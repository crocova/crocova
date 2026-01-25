import { INestApplication } from "@nestjs/common"
import {
  OrganizationRole,
  PermissionAction,
  PermissionResource,
  UserRole,
  UserStatus,
} from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createOrganizationFixture,
  createRoleFixture,
  createRoleWithPermissionsFixture,
  createSystemRoleFixture,
  createUserFixture,
} from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  getTestPrismaClient,
  MockJwtAuthGuard,
  MockPermissionsGuard,
} from "../../utils"

describe("Roles (e2e)", () => {
  let app: INestApplication
  let prisma: ReturnType<typeof getTestPrismaClient>

  beforeAll(async () => {
    app = await createTestApp()
    prisma = getTestPrismaClient()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  beforeEach(async () => {
    await cleanDatabase()
    MockJwtAuthGuard.resetUser()
    MockPermissionsGuard.reset()
  })

  function userToDto(user: {
    id: string
    email: string
    name: string | null
    image: string | null
    role: UserRole
    status: UserStatus
    currentOrganizationId: string | null
    emailVerified: Date | null
    createdAt: Date
    updatedAt: Date
    lastLoginAt: Date | null
  }): UserDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      role: user.role,
      status: user.status,
      currentOrganizationId: user.currentOrganizationId,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastLoginAt: user.lastLoginAt,
      timezoneId: "test-timezone-id",
      timezone: {
        id: "test-timezone-id",
        code: "UTC",
        label: "UTC",
        utcOffset: "+00:00",
        region: "UTC",
      },
    }
  }

  // ============================================================================
  // GET /organizations/:orgId/roles - List all roles
  // ============================================================================

  describe("GET /organizations/:orgId/roles", () => {
    it("should return all roles for organization", async () => {
      const org = await createOrganizationFixture()
      await createRoleFixture({ organizationId: org.id, name: "Custom Role 1" })
      await createRoleFixture({ organizationId: org.id, name: "Custom Role 2" })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles`)
        .expect(200)

      expect(response.body).toBeInstanceOf(Array)
      expect(response.body.length).toBe(2)
      expect(response.body.map((r: { name: string }) => r.name)).toContain("Custom Role 1")
      expect(response.body.map((r: { name: string }) => r.name)).toContain("Custom Role 2")
    })

    it("should return empty array for org with no roles", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles`)
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should not include soft-deleted roles", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })

      // Soft delete the role
      await prisma.customRole.update({
        where: { id: role.id },
        data: { deletedAt: new Date() },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles`)
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should include member count for each role", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })

      // Assign role to a member
      const user = await createUserFixture()
      const member = await addOrganizationMemberFixture(org.id, user.id, OrganizationRole.MEMBER)
      await prisma.organizationMember.update({
        where: { id: member.id },
        data: { customRoleId: role.id },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles`)
        .expect(200)

      expect(response.body[0]).toHaveProperty("memberCount")
      expect(response.body[0].memberCount).toBe(1)
    })
  })

  // ============================================================================
  // GET /organizations/:orgId/roles/:roleId - Get single role
  // ============================================================================

  describe("GET /organizations/:orgId/roles/:roleId", () => {
    it("should return role details with permissions", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleWithPermissionsFixture({
        organizationId: org.id,
        name: "Editor Role",
        permissions: [
          { action: PermissionAction.READ, resource: PermissionResource.JOB_POSTING },
          { action: PermissionAction.UPDATE, resource: PermissionResource.JOB_POSTING },
        ],
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles/${role.id}`)
        .expect(200)

      expect(response.body).toMatchObject({
        id: role.id,
        name: "Editor Role",
      })
      expect(response.body.permissions).toHaveLength(2)
    })

    it("should return 404 for non-existent role", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles/non-existent-id`)
        .expect(404)
    })

    it("should return 404 for role in different organization", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org1.id })

      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org2.id}/roles/${role.id}`)
        .expect(404)
    })
  })

  // ============================================================================
  // POST /organizations/:orgId/roles - Create role
  // ============================================================================

  describe("POST /organizations/:orgId/roles", () => {
    it("should create a new custom role", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles`)
        .send({
          name: "New Custom Role",
          description: "A test role",
          color: "#FF5733",
        })
        .expect(201)

      expect(response.body).toMatchObject({
        name: "New Custom Role",
        description: "A test role",
        color: "#FF5733",
        isSystem: false,
      })
      expect(response.body.id).toBeDefined()

      // Verify in database
      const dbRole = await prisma.customRole.findUnique({
        where: { id: response.body.id },
      })
      expect(dbRole).not.toBeNull()
      expect(dbRole!.name).toBe("New Custom Role")
    })

    it("should create role with permissions", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles`)
        .send({
          name: "Editor Role",
          permissions: [
            { action: "READ", resource: "JOB_POSTING" },
            { action: "UPDATE", resource: "JOB_POSTING" },
            { action: "READ", resource: "APPLICATION" },
          ],
        })
        .expect(201)

      expect(response.body.permissions).toHaveLength(3)

      // Verify permissions in database
      const dbPermissions = await prisma.rolePermission.findMany({
        where: { roleId: response.body.id },
      })
      expect(dbPermissions).toHaveLength(3)
    })

    it("should reject duplicate role name in same org", async () => {
      const org = await createOrganizationFixture()
      await createRoleFixture({ organizationId: org.id, name: "Existing Role" })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles`)
        .send({ name: "Existing Role" })
        .expect(409)
    })

    it("should allow same role name in different orgs", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      await createRoleFixture({ organizationId: org1.id, name: "Shared Name" })

      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org2.id}/roles`)
        .send({ name: "Shared Name" })
        .expect(201)

      expect(response.body.name).toBe("Shared Name")
    })

    it("should reject missing name", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles`)
        .send({ description: "No name provided" })
        .expect(400)
    })

    it("should reject empty name", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles`)
        .send({ name: "" })
        .expect(400)
    })
  })

  // ============================================================================
  // PATCH /organizations/:orgId/roles/:roleId - Update role
  // ============================================================================

  describe("PATCH /organizations/:orgId/roles/:roleId", () => {
    it("should update role name and description", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id, name: "Original Name" })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/roles/${role.id}`)
        .send({
          name: "Updated Name",
          description: "Updated description",
        })
        .expect(200)

      expect(response.body.name).toBe("Updated Name")
      expect(response.body.description).toBe("Updated description")
    })

    it("should update role color", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/roles/${role.id}`)
        .send({ color: "#00FF00" })
        .expect(200)

      expect(response.body.color).toBe("#00FF00")
    })

    it("should reject update of system role", async () => {
      const org = await createOrganizationFixture()
      const systemRole = await createSystemRoleFixture({
        organizationId: org.id,
        name: "System Role",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/roles/${systemRole.id}`)
        .send({ name: "Attempted Update" })
        .expect(403)
    })

    it("should return 404 for non-existent role", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/roles/non-existent-id`)
        .send({ name: "Updated" })
        .expect(404)
    })

    it("should reject duplicate name when updating", async () => {
      const org = await createOrganizationFixture()
      await createRoleFixture({ organizationId: org.id, name: "Existing Name" })
      const roleToUpdate = await createRoleFixture({ organizationId: org.id, name: "Other Role" })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/roles/${roleToUpdate.id}`)
        .send({ name: "Existing Name" })
        .expect(409)
    })
  })

  // ============================================================================
  // DELETE /organizations/:orgId/roles/:roleId - Delete role
  // ============================================================================

  describe("DELETE /organizations/:orgId/roles/:roleId", () => {
    it("should delete a custom role", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/roles/${role.id}`)
        .expect(204)

      // Verify soft deleted
      const deleted = await prisma.customRole.findUnique({
        where: { id: role.id },
      })
      expect(deleted!.deletedAt).not.toBeNull()
    })

    it("should reject deletion of system role", async () => {
      const org = await createOrganizationFixture()
      const systemRole = await createSystemRoleFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/roles/${systemRole.id}`)
        .expect(403)
    })

    it("should reject deletion of role with assigned members", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })

      // Assign role to a member
      const user = await createUserFixture()
      const member = await addOrganizationMemberFixture(org.id, user.id, OrganizationRole.MEMBER)
      await prisma.organizationMember.update({
        where: { id: member.id },
        data: { customRoleId: role.id },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/roles/${role.id}`)
        .expect(400)
    })

    it("should return 404 for non-existent role", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/roles/non-existent-id`)
        .expect(404)
    })
  })

  // ============================================================================
  // GET /organizations/:orgId/roles/:roleId/permissions - Get role permissions
  // ============================================================================

  describe("GET /organizations/:orgId/roles/:roleId/permissions", () => {
    it("should return permissions for a role", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleWithPermissionsFixture({
        organizationId: org.id,
        permissions: [
          { action: PermissionAction.READ, resource: PermissionResource.JOB_POSTING },
          { action: PermissionAction.CREATE, resource: PermissionResource.APPLICATION },
        ],
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles/${role.id}/permissions`)
        .expect(200)

      expect(response.body).toHaveLength(2)
      expect(response.body[0]).toHaveProperty("action")
      expect(response.body[0]).toHaveProperty("resource")
    })

    it("should return empty array for role with no permissions", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles/${role.id}/permissions`)
        .expect(200)

      expect(response.body).toEqual([])
    })
  })

  // ============================================================================
  // PUT /organizations/:orgId/roles/:roleId/permissions - Update role permissions
  // ============================================================================

  describe("PUT /organizations/:orgId/roles/:roleId/permissions", () => {
    it("should replace all permissions for a role", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleWithPermissionsFixture({
        organizationId: org.id,
        permissions: [{ action: PermissionAction.READ, resource: PermissionResource.JOB_POSTING }],
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .put(`/organizations/${org.id}/roles/${role.id}/permissions`)
        .send({
          permissions: [
            { action: "CREATE", resource: "APPLICATION" },
            { action: "READ", resource: "APPLICATION" },
            { action: "UPDATE", resource: "APPLICATION" },
          ],
        })
        .expect(200)

      expect(response.body).toHaveLength(3)

      // Verify old permissions are gone
      const dbPermissions = await prisma.rolePermission.findMany({
        where: { roleId: role.id },
      })
      expect(dbPermissions).toHaveLength(3)
      expect(dbPermissions.some((p) => p.resource === "JOB_POSTING")).toBe(false)
    })

    it("should reject permission update for system role", async () => {
      const org = await createOrganizationFixture()
      const systemRole = await createSystemRoleFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .put(`/organizations/${org.id}/roles/${systemRole.id}/permissions`)
        .send({
          permissions: [{ action: "MANAGE", resource: "JOB_POSTING" }],
        })
        .expect(403)
    })

    it("should clear all permissions when empty array provided", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleWithPermissionsFixture({
        organizationId: org.id,
        permissions: [
          { action: PermissionAction.READ, resource: PermissionResource.JOB_POSTING },
          { action: PermissionAction.UPDATE, resource: PermissionResource.JOB_POSTING },
        ],
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .put(`/organizations/${org.id}/roles/${role.id}/permissions`)
        .send({ permissions: [] })
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should return 404 for non-existent role", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .put(`/organizations/${org.id}/roles/non-existent-id/permissions`)
        .send({ permissions: [] })
        .expect(404)
    })
  })

  // ============================================================================
  // POST /organizations/:orgId/roles/:roleId/duplicate - Duplicate role
  // ============================================================================

  describe("POST /organizations/:orgId/roles/:roleId/duplicate", () => {
    it("should duplicate a role with all its permissions", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleWithPermissionsFixture({
        organizationId: org.id,
        name: "Original Role",
        permissions: [
          { action: PermissionAction.READ, resource: PermissionResource.JOB_POSTING },
          { action: PermissionAction.UPDATE, resource: PermissionResource.JOB_POSTING },
        ],
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles/${role.id}/duplicate`)
        .send({ name: "Duplicated Role" })
        .expect(201)

      expect(response.body.name).toBe("Duplicated Role")
      expect(response.body.id).not.toBe(role.id)
      expect(response.body.permissions).toHaveLength(2)
      expect(response.body.isSystem).toBe(false)
    })

    it("should reject duplicate with existing name", async () => {
      const org = await createOrganizationFixture()
      await createRoleFixture({ organizationId: org.id, name: "Existing Name" })
      const role = await createRoleFixture({ organizationId: org.id, name: "Role to Duplicate" })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles/${role.id}/duplicate`)
        .send({ name: "Existing Name" })
        .expect(409)
    })

    it("should return 404 for non-existent role", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles/non-existent-id/duplicate`)
        .send({ name: "New Role" })
        .expect(404)
    })
  })

  // ============================================================================
  // POST /organizations/:orgId/roles/:roleId/assign/:userId - Assign role
  // ============================================================================

  describe("POST /organizations/:orgId/roles/:roleId/assign/:userId", () => {
    it("should assign role to a member", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })
      const user = await createUserFixture()
      await addOrganizationMemberFixture(org.id, user.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles/${role.id}/assign/${user.id}`)
        .expect(200)

      expect(response.body.success).toBe(true)

      // Verify in database
      const member = await prisma.organizationMember.findFirst({
        where: { organizationId: org.id, userId: user.id },
      })
      expect(member!.customRoleId).toBe(role.id)
    })

    it("should return 404 for non-member", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles/${role.id}/assign/${nonMember.id}`)
        .expect(404)
    })

    it("should return 404 for non-existent role", async () => {
      const org = await createOrganizationFixture()
      const user = await createUserFixture()
      await addOrganizationMemberFixture(org.id, user.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles/non-existent-id/assign/${user.id}`)
        .expect(404)
    })
  })

  // ============================================================================
  // POST /organizations/:orgId/roles/:roleId/unassign/:userId - Unassign role
  // ============================================================================

  describe("POST /organizations/:orgId/roles/:roleId/unassign/:userId", () => {
    it("should unassign role from a member", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })
      const user = await createUserFixture()
      const member = await addOrganizationMemberFixture(org.id, user.id, OrganizationRole.MEMBER)

      // Assign role first
      await prisma.organizationMember.update({
        where: { id: member.id },
        data: { customRoleId: role.id },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles/${role.id}/unassign/${user.id}`)
        .expect(200)

      expect(response.body.success).toBe(true)

      // Verify role is removed
      const updatedMember = await prisma.organizationMember.findFirst({
        where: { organizationId: org.id, userId: user.id },
      })
      expect(updatedMember!.customRoleId).toBeNull()
    })

    it("should return 404 for non-member", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/roles/${role.id}/unassign/${nonMember.id}`)
        .expect(404)
    })
  })

  // ============================================================================
  // GET /organizations/:orgId/roles/:roleId/members - Get role members
  // ============================================================================

  describe("GET /organizations/:orgId/roles/:roleId/members", () => {
    it("should return all members assigned to a role", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })

      // Create and assign multiple members
      const user1 = await createUserFixture()
      const user2 = await createUserFixture()
      const member1 = await addOrganizationMemberFixture(org.id, user1.id, OrganizationRole.MEMBER)
      const member2 = await addOrganizationMemberFixture(org.id, user2.id, OrganizationRole.MEMBER)

      await prisma.organizationMember.updateMany({
        where: { id: { in: [member1.id, member2.id] } },
        data: { customRoleId: role.id },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles/${role.id}/members`)
        .expect(200)

      expect(response.body).toHaveLength(2)
    })

    it("should return empty array for role with no members", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles/${role.id}/members`)
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should return 404 for non-existent role", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles/non-existent-id/members`)
        .expect(404)
    })
  })
})
