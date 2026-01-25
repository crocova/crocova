import { INestApplication } from "@nestjs/common"
import { OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createOrganizationFixture,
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
  })

  describe("PATCH /organizations/:organizationId/members/:userId", () => {
    it("should update role as OWNER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${memberUser.id}`)
        .send({ role: "ADMIN" })
        .expect(200)

      expect(response.body.role).toBe("ADMIN")

      // Verify in database
      const membership = await prisma.organizationMember.findFirst({
        where: { organizationId: org.id, userId: memberUser.id },
      })
      expect(membership!.role).toBe("ADMIN")
    })

    it("should update role as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${memberUser.id}`)
        .send({ role: "VIEWER" })
        .expect(200)

      expect(response.body.role).toBe("VIEWER")
    })

    it("should deny update when permission denied", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)
      const otherMember = await createUserFixture()
      await addOrganizationMemberFixture(org.id, otherMember.id)

      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${otherMember.id}`)
        .send({ role: "ADMIN" })
        .expect(403)
    })

    it("should reject changing OWNER role without transfer", async () => {
      const org = await createOrganizationFixture()

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${org.owner.id}`)
        .send({ role: "ADMIN" })
        .expect(400)
    })

    it("should return 404 for non-existent member", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/non-existent-user`)
        .send({ role: "ADMIN" })
        .expect(404)
    })

    it("should reject invalid role", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/members/${memberUser.id}`)
        .send({ role: "INVALID_ROLE" })
        .expect(400)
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
