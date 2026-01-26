import { INestApplication } from "@nestjs/common"
import { OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createOrganizationFixture,
  createRoleFixture,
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

describe("Organization Members (e2e)", () => {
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

  describe("GET /organizations/:organizationId/members", () => {
    it("should return list of members for OWNER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/members`)
        .expect(200)

      expect(response.body).toHaveLength(2)
      expect(response.body[0].user).toBeDefined()
    })

    it("should return list of members for ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/members`)
        .expect(200)

      expect(response.body).toHaveLength(2)
    })

    it("should return list of members for MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/members`)
        .expect(200)

      expect(response.body).toHaveLength(2)
    })

    it("should return list of members for VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/members`)
        .expect(200)

      expect(response.body).toHaveLength(2)
    })

    it("should deny when permission denied", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer()).get(`/organizations/${org.id}/members`).expect(403)
    })

    it("should not include soft-deleted members", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      const membership = await addOrganizationMemberFixture(org.id, memberUser.id)

      // Soft delete the membership
      await prisma.organizationMember.update({
        where: { id: membership.id },
        data: { deletedAt: new Date() },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/members`)
        .expect(200)

      expect(response.body).toHaveLength(1)
    })

    it("should include customRole in response when member has one assigned", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      const membership = await addOrganizationMemberFixture(org.id, memberUser.id)
      const role = await createRoleFixture({
        organizationId: org.id,
        name: "Custom Role",
        color: "#FF5733",
      })

      // Assign the custom role to the member
      await prisma.organizationMember.update({
        where: { id: membership.id },
        data: { customRoleId: role.id },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/members`)
        .expect(200)

      const memberWithRole = response.body.find(
        (m: { userId: string }) => m.userId === memberUser.id
      )
      expect(memberWithRole.customRole).toBeDefined()
      expect(memberWithRole.customRole.id).toBe(role.id)
      expect(memberWithRole.customRole.name).toBe("Custom Role")
      expect(memberWithRole.customRole.color).toBe("#FF5733")
    })
  })

  describe("PATCH /organizations/:organizationId/members/:userId", () => {
    it("should update role as OWNER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      // Create a custom role to assign
      const newRole = await createRoleFixture({
        organizationId: org.id,
        name: "Admin Role",
        color: "#3B82F6",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${memberUser.id}`)
        .send({ customRoleId: newRole.id })
        .expect(200)

      expect(response.body.customRoleId).toBe(newRole.id)
      expect(response.body.customRole.id).toBe(newRole.id)
      expect(response.body.customRole.name).toBe("Admin Role")

      // Verify in database
      const membership = await prisma.organizationMember.findFirst({
        where: { organizationId: org.id, userId: memberUser.id },
      })
      expect(membership!.customRoleId).toBe(newRole.id)
    })

    it("should update role as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      // Create a custom role to assign
      const viewerRole = await createRoleFixture({
        organizationId: org.id,
        name: "Viewer Role",
        color: "#F59E0B",
      })

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${memberUser.id}`)
        .send({ customRoleId: viewerRole.id })
        .expect(200)

      expect(response.body.customRoleId).toBe(viewerRole.id)
      expect(response.body.customRole.name).toBe("Viewer Role")
    })

    it("should deny update when permission denied", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const otherMember = await createUserFixture()
      await addOrganizationMemberFixture(org.id, otherMember.id)

      const role = await createRoleFixture({ organizationId: org.id })

      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${otherMember.id}`)
        .send({ customRoleId: role.id })
        .expect(403)
    })

    it("should reject changing OWNER role without transfer", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${org.owner.id}`)
        .send({ customRoleId: role.id })
        .expect(400)
    })

    it("should return 404 for non-existent member", async () => {
      const org = await createOrganizationFixture()
      const role = await createRoleFixture({ organizationId: org.id })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/non-existent-user`)
        .send({ customRoleId: role.id })
        .expect(404)
    })

    it("should reject invalid customRoleId format", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${memberUser.id}`)
        .send({ customRoleId: "invalid-not-uuid" })
        .expect(400)
    })

    it("should return 404 for non-existent role", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${memberUser.id}`)
        .send({ customRoleId: "00000000-0000-0000-0000-000000000000" })
        .expect(404)
    })

    it("should reject role from different organization", async () => {
      const org = await createOrganizationFixture()
      const otherOrg = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      // Create a role in a different organization
      const otherOrgRole = await createRoleFixture({ organizationId: otherOrg.id })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${memberUser.id}`)
        .send({ customRoleId: otherOrgRole.id })
        .expect(404) // Role not found in this organization
    })
  })

  describe("DELETE /organizations/:organizationId/members/:userId", () => {
    it("should remove member as OWNER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/members/${memberUser.id}`)
        .expect(200)

      // Verify soft deleted
      const membership = await prisma.organizationMember.findFirst({
        where: { organizationId: org.id, userId: memberUser.id },
      })
      expect(membership!.deletedAt).not.toBeNull()
    })

    it("should remove member as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/members/${memberUser.id}`)
        .expect(200)
    })

    it("should deny remove when permission denied", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const otherMember = await createUserFixture()
      await addOrganizationMemberFixture(org.id, otherMember.id)

      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/members/${otherMember.id}`)
        .expect(403)
    })

    it("should not allow removing OWNER", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/members/${org.owner.id}`)
        .expect(400)
    })

    it("should return 404 for non-existent member", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/members/non-existent-user`)
        .expect(404)
    })
  })
})
