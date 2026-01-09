import { INestApplication } from "@nestjs/common"
import { InvitationStatus, OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createAcceptedOrgInvitationFixture,
  createExpiredOrgInvitationFixture,
  createOrganizationFixture,
  createOrganizationInvitationFixture,
  createPendingOrgInvitationFixture,
  createRevokedOrgInvitationFixture,
  createUserFixture,
} from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  getTestPrismaClient,
  MockJwtAuthGuard,
} from "../../utils"

describe("Organization Invitations (e2e)", () => {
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

  describe("POST /organizations/:organizationId/invitations", () => {
    it("should create invitation as OWNER", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations`)
        .send({ email: "newmember@example.com", timezoneId: "test-utc-timezone" })
        .expect(201)

      expect(response.body).toMatchObject({
        email: "newmember@example.com",
        role: OrganizationRole.MEMBER,
        status: InvitationStatus.PENDING,
        organizationId: org.id,
        invitedBy: org.owner.id,
      })
      expect(response.body.id).toBeDefined()
      expect(response.body.token).toBeDefined()
      expect(response.body.expiresAt).toBeDefined()

      // Verify token format (64-char hex)
      expect(response.body.token).toMatch(/^[a-f0-9]{64}$/)
    })

    it("should create invitation as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations`)
        .send({ email: "admin-invited@example.com", timezoneId: "test-utc-timezone" })
        .expect(201)

      expect(response.body.invitedBy).toBe(adminUser.id)
    })

    it("should reject invitation by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations`)
        .send({ email: "member-invited@example.com", timezoneId: "test-utc-timezone" })
        .expect(403)
    })

    it("should reject invitation by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)
      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations`)
        .send({ email: "viewer-invited@example.com", timezoneId: "test-utc-timezone" })
        .expect(403)
    })

    it("should reject invitation by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations`)
        .send({ email: "nonmember-invited@example.com", timezoneId: "test-utc-timezone" })
        .expect(403)
    })

    it("should create invitation with custom role", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations`)
        .send({
          email: "admin@example.com",
          role: OrganizationRole.ADMIN,
          timezoneId: "test-utc-timezone",
        })
        .expect(201)

      expect(response.body.role).toBe(OrganizationRole.ADMIN)
    })

    it("should create invitation with message", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations`)
        .send({
          email: "message@example.com",
          message: "Welcome to our team!",
          timezoneId: "test-utc-timezone",
        })
        .expect(201)

      expect(response.body.message).toBe("Welcome to our team!")
    })

    it("should reject invalid email format", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations`)
        .send({ email: "invalid-email" })
        .expect(400)
    })

    it("should reject message longer than 500 characters", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const longMessage = "a".repeat(501)
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations`)
        .send({ email: "long-message@example.com", message: longMessage })
        .expect(400)
    })

    it("should reject duplicate pending invitation for same email in same org", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create first invitation
      await createPendingOrgInvitationFixture(org.id, org.owner.id, "duplicate@example.com")

      // Try to create another invitation for same email
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations`)
        .send({ email: "duplicate@example.com" })
        .expect(400)
    })

    it("should reject invitation for existing member", async () => {
      const org = await createOrganizationFixture()
      const existingMember = await createUserFixture({ email: "existing@example.com" })
      await addOrganizationMemberFixture(org.id, existingMember.id, OrganizationRole.MEMBER)
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations`)
        .send({ email: "existing@example.com" })
        .expect(400)
    })

    it("should allow same email invitation in different org", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org1.owner))

      // Create invitation in org1
      await createPendingOrgInvitationFixture(org1.id, org1.owner.id, "same-email@example.com")

      // Switch to org2 owner
      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      // Should be able to create invitation in org2 for same email
      const response = await request(app.getHttpServer())
        .post(`/organizations/${org2.id}/invitations`)
        .send({ email: "same-email@example.com", timezoneId: "test-utc-timezone" })
        .expect(201)

      expect(response.body.organizationId).toBe(org2.id)
    })
  })

  describe("GET /organizations/:organizationId/invitations", () => {
    it("should list invitations as OWNER", async () => {
      const org = await createOrganizationFixture()
      await createPendingOrgInvitationFixture(org.id, org.owner.id, "invite1@test.com")
      await createPendingOrgInvitationFixture(org.id, org.owner.id, "invite2@test.com")
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/invitations`)
        .expect(200)

      expect(response.body).toHaveLength(2)
    })

    it("should list invitations as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      await createPendingOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/invitations`)
        .expect(200)

      expect(response.body).toHaveLength(1)
    })

    it("should reject list by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer()).get(`/organizations/${org.id}/invitations`).expect(403)
    })

    it("should reject list by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer()).get(`/organizations/${org.id}/invitations`).expect(403)
    })

    it("should return empty array when no invitations exist", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/invitations`)
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should only return invitations for the specific org", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      await createPendingOrgInvitationFixture(org1.id, org1.owner.id, "org1-invite@test.com")
      await createPendingOrgInvitationFixture(org2.id, org2.owner.id, "org2-invite@test.com")
      MockJwtAuthGuard.setUser(userToDto(org1.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/invitations`)
        .expect(200)

      expect(response.body).toHaveLength(1)
      expect(response.body[0].email).toBe("org1-invite@test.com")
    })
  })

  describe("DELETE /organizations/:organizationId/invitations/:id", () => {
    it("should revoke invitation as OWNER", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createPendingOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/invitations/${invitation.id}`)
        .expect(200)

      expect(response.body.success).toBe(true)

      // Verify in database
      const revokedInvitation = await prisma.organizationInvitation.findUnique({
        where: { id: invitation.id },
      })
      expect(revokedInvitation!.status).toBe(InvitationStatus.REVOKED)
    })

    it("should revoke invitation as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const invitation = await createPendingOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/invitations/${invitation.id}`)
        .expect(200)

      expect(response.body.success).toBe(true)
    })

    it("should reject revoke by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      const invitation = await createPendingOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/invitations/${invitation.id}`)
        .expect(403)
    })

    it("should reject revoke by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      const invitation = await createPendingOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/invitations/${invitation.id}`)
        .expect(403)
    })

    it("should reject revoking non-existent invitation", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/invitations/non-existent-id`)
        .expect(404)
    })

    it("should reject revoking accepted invitation", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createAcceptedOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/invitations/${invitation.id}`)
        .expect(400)
    })

    it("should reject revoking already revoked invitation", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createRevokedOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/invitations/${invitation.id}`)
        .expect(400)
    })
  })

  describe("POST /organizations/:organizationId/invitations/:id/resend", () => {
    it("should resend invitation as OWNER", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createPendingOrgInvitationFixture(org.id, org.owner.id)
      const originalToken = invitation.token
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations/${invitation.id}/resend`)
        .expect(201)

      expect(response.body.token).toBeDefined()
      expect(response.body.token).not.toBe(originalToken)
      expect(response.body.token).toMatch(/^[a-f0-9]{64}$/)
    })

    it("should resend invitation as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      const invitation = await createPendingOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations/${invitation.id}/resend`)
        .expect(201)

      expect(response.body.token).toBeDefined()
    })

    it("should reject resend by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      const invitation = await createPendingOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations/${invitation.id}/resend`)
        .expect(403)
    })

    it("should reject resend by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      const invitation = await createPendingOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations/${invitation.id}/resend`)
        .expect(403)
    })

    it("should reject resending non-existent invitation", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations/non-existent-id/resend`)
        .expect(404)
    })

    it("should reject resending accepted invitation", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createAcceptedOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations/${invitation.id}/resend`)
        .expect(400)
    })

    it("should reject resending revoked invitation", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createRevokedOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations/${invitation.id}/resend`)
        .expect(400)
    })

    it("should allow resending expired invitation", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createExpiredOrgInvitationFixture(org.id, org.owner.id)
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/invitations/${invitation.id}/resend`)
        .expect(201)

      // Should have new token and extended expiry
      expect(response.body.token).toBeDefined()
      expect(response.body.token).not.toBe(invitation.token)

      const newExpiresAt = new Date(response.body.expiresAt)
      expect(newExpiresAt.getTime()).toBeGreaterThan(Date.now())
    })
  })

  describe("GET /organization-invitations/:token/validate", () => {
    it("should validate token without auth", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createPendingOrgInvitationFixture(
        org.id,
        org.owner.id,
        "validate@test.com"
      )
      // No auth set - should work without authentication

      const response = await request(app.getHttpServer())
        .get(`/organization-invitations/${invitation.token}/validate`)
        .expect(200)

      expect(response.body).toMatchObject({
        valid: true,
        email: "validate@test.com",
        role: OrganizationRole.MEMBER,
      })
      expect(response.body.organization).toBeDefined()
    })

    it("should validate token with matching email query param", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createPendingOrgInvitationFixture(
        org.id,
        org.owner.id,
        "email-check@test.com"
      )

      const response = await request(app.getHttpServer())
        .get(`/organization-invitations/${invitation.token}/validate?email=email-check@test.com`)
        .expect(200)

      expect(response.body.valid).toBe(true)
    })

    it("should reject invalid token", async () => {
      await request(app.getHttpServer())
        .get("/organization-invitations/invalid-token/validate")
        .expect(404)
    })

    it("should reject mismatched email", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createPendingOrgInvitationFixture(
        org.id,
        org.owner.id,
        "correct@test.com"
      )

      await request(app.getHttpServer())
        .get(`/organization-invitations/${invitation.token}/validate?email=wrong@test.com`)
        .expect(403)
    })

    it("should reject already accepted invitation", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createAcceptedOrgInvitationFixture(org.id, org.owner.id)

      await request(app.getHttpServer())
        .get(`/organization-invitations/${invitation.token}/validate`)
        .expect(400)
    })

    it("should reject already revoked invitation", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createRevokedOrgInvitationFixture(org.id, org.owner.id)

      await request(app.getHttpServer())
        .get(`/organization-invitations/${invitation.token}/validate`)
        .expect(400)
    })

    it("should reject expired invitation", async () => {
      const org = await createOrganizationFixture()
      const invitation = await createExpiredOrgInvitationFixture(org.id, org.owner.id)

      await request(app.getHttpServer())
        .get(`/organization-invitations/${invitation.token}/validate`)
        .expect(400)
    })
  })

  describe("POST /organization-invitations/:token/accept", () => {
    it("should accept invitation and create membership", async () => {
      const org = await createOrganizationFixture()
      const invitedUser = await createUserFixture({
        email: "invited@test.com",
        status: UserStatus.PENDING,
      })
      const invitation = await createPendingOrgInvitationFixture(
        org.id,
        org.owner.id,
        "invited@test.com",
        OrganizationRole.ADMIN
      )
      MockJwtAuthGuard.setUser(userToDto(invitedUser))

      const response = await request(app.getHttpServer())
        .post(`/organization-invitations/${invitation.token}/accept`)
        .expect(201)

      expect(response.body).toMatchObject({
        success: true,
        organizationId: org.id,
      })

      // Verify membership created
      const membership = await prisma.organizationMember.findFirst({
        where: { organizationId: org.id, userId: invitedUser.id },
      })
      expect(membership).not.toBeNull()
      expect(membership!.role).toBe(OrganizationRole.ADMIN)

      // Verify invitation status
      const updatedInvitation = await prisma.organizationInvitation.findUnique({
        where: { id: invitation.id },
      })
      expect(updatedInvitation!.status).toBe(InvitationStatus.ACCEPTED)
      expect(updatedInvitation!.acceptedAt).not.toBeNull()
    })

    it("should set user status to ACTIVE", async () => {
      const org = await createOrganizationFixture()
      const invitedUser = await createUserFixture({
        email: "activate@test.com",
        status: UserStatus.PENDING,
      })
      const invitation = await createPendingOrgInvitationFixture(
        org.id,
        org.owner.id,
        "activate@test.com"
      )
      MockJwtAuthGuard.setUser(userToDto(invitedUser))

      await request(app.getHttpServer())
        .post(`/organization-invitations/${invitation.token}/accept`)
        .expect(201)

      const updatedUser = await prisma.user.findUnique({ where: { id: invitedUser.id } })
      expect(updatedUser!.status).toBe(UserStatus.ACTIVE)
    })

    it("should set currentOrganizationId if null", async () => {
      const org = await createOrganizationFixture()
      const invitedUser = await createUserFixture({
        email: "no-org@test.com",
        status: UserStatus.PENDING,
      })
      // User has no currentOrganizationId
      expect(invitedUser.currentOrganizationId).toBeNull()

      const invitation = await createPendingOrgInvitationFixture(
        org.id,
        org.owner.id,
        "no-org@test.com"
      )
      MockJwtAuthGuard.setUser(userToDto(invitedUser))

      await request(app.getHttpServer())
        .post(`/organization-invitations/${invitation.token}/accept`)
        .expect(201)

      const updatedUser = await prisma.user.findUnique({ where: { id: invitedUser.id } })
      expect(updatedUser!.currentOrganizationId).toBe(org.id)
    })

    it("should NOT change currentOrganizationId if already set", async () => {
      const existingOrg = await createOrganizationFixture()
      const newOrg = await createOrganizationFixture()
      const invitedUser = await createUserFixture({
        email: "has-org@test.com",
        status: UserStatus.ACTIVE,
      })
      // Set current organization
      await prisma.user.update({
        where: { id: invitedUser.id },
        data: { currentOrganizationId: existingOrg.id },
      })

      const invitation = await createPendingOrgInvitationFixture(
        newOrg.id,
        newOrg.owner.id,
        "has-org@test.com"
      )
      const updatedInvitedUser = await prisma.user.findUnique({ where: { id: invitedUser.id } })
      MockJwtAuthGuard.setUser(userToDto(updatedInvitedUser!))

      await request(app.getHttpServer())
        .post(`/organization-invitations/${invitation.token}/accept`)
        .expect(201)

      const userAfterAccept = await prisma.user.findUnique({ where: { id: invitedUser.id } })
      expect(userAfterAccept!.currentOrganizationId).toBe(existingOrg.id) // Not changed
    })

    it("should reject invalid token", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      await request(app.getHttpServer())
        .post("/organization-invitations/invalid-token/accept")
        .expect(404)
    })

    it("should reject email mismatch", async () => {
      const org = await createOrganizationFixture()
      const wrongUser = await createUserFixture({ email: "wrong@test.com" })
      const invitation = await createPendingOrgInvitationFixture(
        org.id,
        org.owner.id,
        "correct@test.com"
      )
      MockJwtAuthGuard.setUser(userToDto(wrongUser))

      await request(app.getHttpServer())
        .post(`/organization-invitations/${invitation.token}/accept`)
        .expect(403)
    })

    it("should reject already accepted invitation", async () => {
      const org = await createOrganizationFixture()
      const invitedUser = await createUserFixture({ email: "already-accepted@test.com" })
      const invitation = await createAcceptedOrgInvitationFixture(
        org.id,
        org.owner.id,
        "already-accepted@test.com"
      )
      MockJwtAuthGuard.setUser(userToDto(invitedUser))

      await request(app.getHttpServer())
        .post(`/organization-invitations/${invitation.token}/accept`)
        .expect(400)
    })

    it("should reject revoked invitation", async () => {
      const org = await createOrganizationFixture()
      const invitedUser = await createUserFixture({ email: "revoked@test.com" })
      const invitation = await createRevokedOrgInvitationFixture(
        org.id,
        org.owner.id,
        "revoked@test.com"
      )
      MockJwtAuthGuard.setUser(userToDto(invitedUser))

      await request(app.getHttpServer())
        .post(`/organization-invitations/${invitation.token}/accept`)
        .expect(400)
    })

    it("should reject expired invitation", async () => {
      const org = await createOrganizationFixture()
      const invitedUser = await createUserFixture({ email: "expired@test.com" })
      const invitation = await createExpiredOrgInvitationFixture(
        org.id,
        org.owner.id,
        "expired@test.com"
      )
      MockJwtAuthGuard.setUser(userToDto(invitedUser))

      await request(app.getHttpServer())
        .post(`/organization-invitations/${invitation.token}/accept`)
        .expect(400)
    })

    it("should handle already a member gracefully", async () => {
      const org = await createOrganizationFixture()
      const existingMember = await createUserFixture({ email: "existing-member@test.com" })
      await addOrganizationMemberFixture(org.id, existingMember.id, OrganizationRole.MEMBER)

      // Create invitation for existing member (edge case)
      const invitation = await createOrganizationInvitationFixture({
        organizationId: org.id,
        invitedBy: org.owner.id,
        email: "existing-member@test.com",
        status: InvitationStatus.PENDING,
      })
      MockJwtAuthGuard.setUser(userToDto(existingMember))

      // Should succeed without creating duplicate membership
      const response = await request(app.getHttpServer())
        .post(`/organization-invitations/${invitation.token}/accept`)
        .expect(201)

      expect(response.body.success).toBe(true)

      // Verify only one membership exists
      const memberships = await prisma.organizationMember.findMany({
        where: { organizationId: org.id, userId: existingMember.id },
      })
      expect(memberships).toHaveLength(1)
    })
  })
})
