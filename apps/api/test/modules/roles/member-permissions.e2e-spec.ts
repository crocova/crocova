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
  createUserFixture,
  createUserPermissionFixture,
} from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  getTestPrismaClient,
  MockJwtAuthGuard,
  MockPermissionsGuard,
} from "../../utils"

describe("Member Permissions (e2e)", () => {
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
  // GET /organizations/:orgId/members/:memberId/permissions
  // ============================================================================

  describe("GET /organizations/:orgId/members/:memberId/permissions", () => {
    it("should return permission overrides for a member", async () => {
      const org = await createOrganizationFixture()
      const targetUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, targetUser.id, OrganizationRole.MEMBER)

      // Create permission override
      await createUserPermissionFixture({
        organizationId: org.id,
        userId: targetUser.id,
        action: PermissionAction.MANAGE,
        resource: PermissionResource.JOB_POSTING,
        reason: "Special access granted",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/members/${targetUser.id}/permissions`)
        .expect(200)

      expect(response.body).toBeInstanceOf(Array)
      expect(response.body.length).toBe(1)
      expect(response.body[0]).toMatchObject({
        action: "MANAGE",
        resource: "JOB_POSTING",
        reason: "Special access granted",
      })
    })

    it("should return empty array for member with no overrides", async () => {
      const org = await createOrganizationFixture()
      const targetUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, targetUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/members/${targetUser.id}/permissions`)
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should not return expired permission overrides", async () => {
      const org = await createOrganizationFixture()
      const targetUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, targetUser.id, OrganizationRole.MEMBER)

      // Create expired permission
      await createUserPermissionFixture({
        organizationId: org.id,
        userId: targetUser.id,
        action: PermissionAction.MANAGE,
        resource: PermissionResource.JOB_POSTING,
        expiresAt: new Date(Date.now() - 86400000), // Expired yesterday
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/members/${targetUser.id}/permissions`)
        .expect(200)

      expect(response.body).toEqual([])
    })
  })

  // ============================================================================
  // POST /organizations/:orgId/members/:memberId/permissions - Grant permission
  // ============================================================================

  describe("POST /organizations/:orgId/members/:memberId/permissions", () => {
    it("should grant a permission to a member", async () => {
      const org = await createOrganizationFixture()
      const targetUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, targetUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/members/${targetUser.id}/permissions`)
        .send({
          action: "MANAGE",
          resource: "EMAIL_TEMPLATE",
          reason: "Needs to manage templates for project",
        })
        .expect(201)

      expect(response.body).toMatchObject({
        action: "MANAGE",
        resource: "EMAIL_TEMPLATE",
        reason: "Needs to manage templates for project",
      })
      expect(response.body.id).toBeDefined()

      // Verify in database
      const dbPermission = await prisma.userPermission.findFirst({
        where: { userId: targetUser.id, organizationId: org.id },
      })
      expect(dbPermission).not.toBeNull()
      expect(dbPermission!.action).toBe("MANAGE")
      expect(dbPermission!.resource).toBe("EMAIL_TEMPLATE")
    })

    it("should grant permission with expiration date", async () => {
      const org = await createOrganizationFixture()
      const targetUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, targetUser.id, OrganizationRole.MEMBER)

      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/members/${targetUser.id}/permissions`)
        .send({
          action: "MANAGE",
          resource: "APPLICATION",
          expiresAt: expiresAt.toISOString(),
        })
        .expect(201)

      expect(response.body.expiresAt).toBeDefined()
      expect(new Date(response.body.expiresAt).getTime()).toBeCloseTo(expiresAt.getTime(), -3)
    })

    it("should grant inverted (deny) permission", async () => {
      const org = await createOrganizationFixture()
      const targetUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, targetUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/members/${targetUser.id}/permissions`)
        .send({
          action: "DELETE",
          resource: "JOB_POSTING",
          inverted: true,
          reason: "Temporarily blocking delete access",
        })
        .expect(201)

      expect(response.body.inverted).toBe(true)
    })

    it("should return 404 for non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/members/${nonMember.id}/permissions`)
        .send({
          action: "READ",
          resource: "APPLICATION",
        })
        .expect(404)
    })

    it("should validate required fields", async () => {
      const org = await createOrganizationFixture()
      const targetUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, targetUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/members/${targetUser.id}/permissions`)
        .send({ action: "READ" }) // Missing resource
        .expect(400)
    })

    it("should validate action enum values", async () => {
      const org = await createOrganizationFixture()
      const targetUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, targetUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/members/${targetUser.id}/permissions`)
        .send({
          action: "INVALID_ACTION",
          resource: "JOB_POSTING",
        })
        .expect(400)
    })
  })

  // ============================================================================
  // DELETE /organizations/:orgId/members/:memberId/permissions - Revoke permission
  // ============================================================================

  describe("DELETE /organizations/:orgId/members/:memberId/permissions", () => {
    it("should revoke a permission from a member", async () => {
      const org = await createOrganizationFixture()
      const targetUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, targetUser.id, OrganizationRole.MEMBER)

      // Grant permission first
      await createUserPermissionFixture({
        organizationId: org.id,
        userId: targetUser.id,
        action: PermissionAction.MANAGE,
        resource: PermissionResource.JOB_POSTING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/members/${targetUser.id}/permissions`)
        .send({
          action: "MANAGE",
          resource: "JOB_POSTING",
        })
        .expect(204)

      // Verify permission is soft deleted (deletedAt is set)
      const permissions = await prisma.userPermission.findMany({
        where: { userId: targetUser.id, organizationId: org.id, deletedAt: null },
      })
      expect(permissions).toHaveLength(0)
    })

    it("should return 404 when permission does not exist", async () => {
      const org = await createOrganizationFixture()
      const targetUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, targetUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/members/${targetUser.id}/permissions`)
        .send({
          action: "MANAGE",
          resource: "JOB_POSTING",
        })
        .expect(404)
    })

    it("should return 404 for non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/members/${nonMember.id}/permissions`)
        .send({
          action: "READ",
          resource: "APPLICATION",
        })
        .expect(404)
    })
  })
})
