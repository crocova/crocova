import { INestApplication } from "@nestjs/common"
import { PermissionAction, PermissionResource, UserRole, UserStatus } from "@prisma/client"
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

// Dynamically get the total number of permission resources
// This prevents test breakage when new resources are added
const TOTAL_PERMISSION_RESOURCES = Object.values(PermissionResource).length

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

      expect(response.body.data).toBeInstanceOf(Array)
      // 3 system roles (Admin, Recruiter, Viewer) + 2 custom roles
      expect(response.body.data.length).toBe(5)
      expect(response.body.data.map((r: { name: string }) => r.name)).toContain("Custom Role 1")
      expect(response.body.data.map((r: { name: string }) => r.name)).toContain("Custom Role 2")
    })

    it("should return only system roles for org with no custom roles", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles`)
        .expect(200)

      // Organization fixture seeds 3 system roles: Admin, Recruiter, Viewer
      expect(response.body.data.length).toBe(3)
      expect(response.body.data.every((r: { isSystem: boolean }) => r.isSystem)).toBe(true)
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

      // Only the 3 system roles should remain; the soft-deleted custom role is excluded
      expect(response.body.data.length).toBe(3)
      expect(response.body.data.every((r: { isSystem: boolean }) => r.isSystem)).toBe(true)
    })

    it("should include member count for each role", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })

      // Assign role to a member
      const user = await createUserFixture()
      const member = await addOrganizationMemberFixture(org.id, user.id)
      await prisma.organizationMember.update({
        where: { id: member.id },
        data: { customRoleId: role.id },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/roles`)
        .expect(200)

      const customRole = response.body.data.find((r: { id: string }) => r.id === role.id)
      expect(customRole).toBeDefined()
      expect(customRole).toHaveProperty("memberCount")
      expect(customRole.memberCount).toBe(1)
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
      // resourcePermissions returns all resources with their levels
      expect(response.body.resourcePermissions).toBeInstanceOf(Array)
      expect(response.body.resourcePermissions.length).toBe(TOTAL_PERMISSION_RESOURCES)
      // Check that JOB_POSTING has MANAGER level (since it has READ+UPDATE permissions)
      const jobPostingPerm = response.body.resourcePermissions.find(
        (p: { resource: string }) => p.resource === "JOB_POSTING"
      )
      expect(jobPostingPerm).toHaveProperty("level")
      expect(jobPostingPerm.level).toBe("MANAGER")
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
          resourcePermissions: [
            { resource: "JOB_POSTING", level: "MANAGER" },
            { resource: "APPLICATION", level: "VIEWER" },
          ],
        })
        .expect(201)

      // resourcePermissions returns all resources with their levels
      expect(response.body.resourcePermissions.length).toBe(TOTAL_PERMISSION_RESOURCES)

      // Check specific permissions were set
      const jobPostingPerm = response.body.resourcePermissions.find(
        (p: { resource: string }) => p.resource === "JOB_POSTING"
      )
      expect(jobPostingPerm.level).toBe("MANAGER")

      const applicationPerm = response.body.resourcePermissions.find(
        (p: { resource: string }) => p.resource === "APPLICATION"
      )
      expect(applicationPerm.level).toBe("VIEWER")

      // Verify permissions in database (MANAGER = 1 MANAGE action, VIEWER = 1 READ action)
      const dbPermissions = await prisma.rolePermission.findMany({
        where: { roleId: response.body.id },
      })
      expect(dbPermissions).toHaveLength(2)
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
      const member = await addOrganizationMemberFixture(org.id, user.id)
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
          resourcePermissions: [{ resource: "APPLICATION", level: "MANAGER" }],
        })
        .expect(200)

      // Returns all resources with their levels
      expect(response.body).toHaveLength(TOTAL_PERMISSION_RESOURCES)

      // Check APPLICATION has MANAGER level
      const applicationPerm = response.body.find(
        (p: { resource: string }) => p.resource === "APPLICATION"
      )
      expect(applicationPerm.level).toBe("MANAGER")

      // Verify old permissions are gone (JOB_POSTING should be NONE now)
      const jobPostingPerm = response.body.find(
        (p: { resource: string }) => p.resource === "JOB_POSTING"
      )
      expect(jobPostingPerm.level).toBe("NONE")

      // Verify in database - only 1 MANAGE permission for APPLICATION
      const dbPermissions = await prisma.rolePermission.findMany({
        where: { roleId: role.id },
      })
      expect(dbPermissions).toHaveLength(1)
      expect(dbPermissions[0].resource).toBe("APPLICATION")
    })

    it("should reject permission update for system role", async () => {
      const org = await createOrganizationFixture()
      const systemRole = await createSystemRoleFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .put(`/organizations/${org.id}/roles/${systemRole.id}/permissions`)
        .send({
          resourcePermissions: [{ resource: "JOB_POSTING", level: "MANAGER" }],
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
        .send({ resourcePermissions: [] })
        .expect(200)

      // Returns all resources with NONE level
      expect(response.body).toHaveLength(TOTAL_PERMISSION_RESOURCES)
      expect(response.body.every((p: { level: string }) => p.level === "NONE")).toBe(true)
    })

    it("should return 404 for non-existent role", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .put(`/organizations/${org.id}/roles/non-existent-id/permissions`)
        .send({ resourcePermissions: [] })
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
      // resourcePermissions returns all resources with their levels
      expect(response.body.resourcePermissions).toHaveLength(TOTAL_PERMISSION_RESOURCES)
      // Check that JOB_POSTING has MANAGER level (since it has READ+UPDATE permissions)
      const jobPostingPerm = response.body.resourcePermissions.find(
        (p: { resource: string }) => p.resource === "JOB_POSTING"
      )
      expect(jobPostingPerm.level).toBe("MANAGER")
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
})
