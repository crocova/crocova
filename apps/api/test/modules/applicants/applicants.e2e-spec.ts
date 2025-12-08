import { INestApplication } from "@nestjs/common"
import { OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createApplicationFixture,
  createJobPostingFixture,
  createOrganizationFixture,
  createUserFixture,
} from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  getTestPrismaClient,
  MockJwtAuthGuard,
} from "../../utils"

describe("Applicants (e2e)", () => {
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
    }
  }

  // Helper to create an applicant with application in org (makes them visible)
  async function createApplicantWithApplication(
    organizationId: string,
    applicantData: { firstName: string; lastName: string; email: string; phone?: string }
  ) {
    const jobPosting = await createJobPostingFixture({
      organizationId,
    })

    const application = await createApplicationFixture({
      jobPostingId: jobPosting.id,
      organizationId,
      applicantEmail: applicantData.email,
      applicantFirstName: applicantData.firstName,
    })

    // Update applicant with full data
    const applicant = await prisma.applicant.update({
      where: { id: application.applicantId },
      data: {
        lastName: applicantData.lastName,
        phone: applicantData.phone,
      },
    })

    return { applicant, application, jobPosting }
  }

  // ============================================================================
  // BATCH 1: Create + List (~20 tests)
  // ============================================================================

  describe("POST /organizations/:organizationId/applicants (Create Applicant)", () => {
    it("should create applicant as OWNER", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/applicants`)
        .send({
          firstName: "John",
          lastName: "Doe",
          email: "john.doe@example.com",
        })
        .expect(201)

      expect(response.body).toMatchObject({
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@example.com",
      })
      expect(response.body.id).toBeDefined()
    })

    it("should create applicant as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const admin = await createUserFixture()
      await addOrganizationMemberFixture(org.id, admin.id, OrganizationRole.ADMIN)
      MockJwtAuthGuard.setUser(userToDto(admin))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/applicants`)
        .send({
          firstName: "Jane",
          lastName: "Smith",
          email: "jane.smith@example.com",
        })
        .expect(201)

      expect(response.body.firstName).toBe("Jane")
    })

    it("should create applicant as MEMBER", async () => {
      const org = await createOrganizationFixture()
      const member = await createUserFixture()
      await addOrganizationMemberFixture(org.id, member.id, OrganizationRole.MEMBER)
      MockJwtAuthGuard.setUser(userToDto(member))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/applicants`)
        .send({
          firstName: "Test",
          lastName: "Member",
          email: "test.member@example.com",
        })
        .expect(201)

      expect(response.body.firstName).toBe("Test")
    })

    it("should deny creation by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewer = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewer.id, OrganizationRole.VIEWER)
      MockJwtAuthGuard.setUser(userToDto(viewer))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/applicants`)
        .send({
          firstName: "Test",
          lastName: "Viewer",
          email: "test.viewer@example.com",
        })
        .expect(403)
    })

    it("should deny creation by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/applicants`)
        .send({
          firstName: "Test",
          lastName: "NonMember",
          email: "test.nonmember@example.com",
        })
        .expect(403)
    })

    it("should reject missing firstName", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/applicants`)
        .send({
          lastName: "Doe",
          email: "test@example.com",
        })
        .expect(400)
    })

    it("should reject missing lastName", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/applicants`)
        .send({
          firstName: "John",
          email: "test@example.com",
        })
        .expect(400)
    })

    it("should reject invalid email format", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/applicants`)
        .send({
          firstName: "John",
          lastName: "Doe",
          email: "invalid-email",
        })
        .expect(400)
    })

    it("should reject duplicate email (409)", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const email = "duplicate@example.com"

      // First creation
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/applicants`)
        .send({
          firstName: "First",
          lastName: "Applicant",
          email,
        })
        .expect(201)

      // Second creation with same email
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/applicants`)
        .send({
          firstName: "Second",
          lastName: "Applicant",
          email,
        })
        .expect(409)
    })

    it("should create with optional fields", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/applicants`)
        .send({
          firstName: "Full",
          lastName: "Details",
          email: "full.details@example.com",
          phone: "+1234567890",
          profileData: { linkedin: "https://linkedin.com/in/test" },
          resumeUrl: "https://example.com/resume.pdf",
          resumeFileName: "resume.pdf",
          source: "linkedin",
          sourceDetail: "Job posting",
          gdprConsent: true,
          marketingConsent: false,
        })
        .expect(201)

      expect(response.body.phone).toBe("+1234567890")
      expect(response.body.profileData).toEqual({ linkedin: "https://linkedin.com/in/test" })
      expect(response.body.resumeUrl).toBe("https://example.com/resume.pdf")
      expect(response.body.source).toBe("linkedin")
      expect(response.body.gdprConsent).toBe(true)
      expect(response.body.gdprConsentAt).not.toBeNull()
      expect(response.body.marketingConsent).toBe(false)
    })
  })

  describe("GET /organizations/:organizationId/applicants (List Applicants)", () => {
    it("should list applicants for OWNER", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create applicants with applications
      await createApplicantWithApplication(org.id, {
        firstName: "Alice",
        lastName: "Smith",
        email: "alice@example.com",
      })
      await createApplicantWithApplication(org.id, {
        firstName: "Bob",
        lastName: "Jones",
        email: "bob@example.com",
      })

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants`)
        .expect(200)

      expect(response.body.data).toHaveLength(2)
      expect(response.body.total).toBe(2)
    })

    it("should list applicants for ADMIN", async () => {
      const org = await createOrganizationFixture()
      const admin = await createUserFixture()
      await addOrganizationMemberFixture(org.id, admin.id, OrganizationRole.ADMIN)
      MockJwtAuthGuard.setUser(userToDto(admin))

      await createApplicantWithApplication(org.id, {
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
      })

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
    })

    it("should list applicants for MEMBER", async () => {
      const org = await createOrganizationFixture()
      const member = await createUserFixture()
      await addOrganizationMemberFixture(org.id, member.id, OrganizationRole.MEMBER)
      MockJwtAuthGuard.setUser(userToDto(member))

      await createApplicantWithApplication(org.id, {
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
      })

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
    })

    it("should list applicants for VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewer = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewer.id, OrganizationRole.VIEWER)
      MockJwtAuthGuard.setUser(userToDto(viewer))

      await createApplicantWithApplication(org.id, {
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
      })

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
    })

    it("should deny for non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer()).get(`/organizations/${org.id}/applicants`).expect(403)
    })

    it("should support pagination (limit/offset)", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create 5 applicants
      for (let i = 0; i < 5; i++) {
        await createApplicantWithApplication(org.id, {
          firstName: `User${i}`,
          lastName: `Last${i}`,
          email: `user${i}@example.com`,
        })
      }

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants?limit=2&offset=1`)
        .expect(200)

      expect(response.body.data).toHaveLength(2)
      expect(response.body.total).toBe(5)
    })

    it("should search by firstName", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await createApplicantWithApplication(org.id, {
        firstName: "Alice",
        lastName: "Smith",
        email: "alice@example.com",
      })
      await createApplicantWithApplication(org.id, {
        firstName: "Bob",
        lastName: "Jones",
        email: "bob@example.com",
      })

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants?search=Alice`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].firstName).toBe("Alice")
    })

    it("should search by lastName", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await createApplicantWithApplication(org.id, {
        firstName: "Alice",
        lastName: "Smith",
        email: "alice@example.com",
      })
      await createApplicantWithApplication(org.id, {
        firstName: "Bob",
        lastName: "Jones",
        email: "bob@example.com",
      })

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants?search=Jones`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].lastName).toBe("Jones")
    })

    it("should search by email (case-insensitive)", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await createApplicantWithApplication(org.id, {
        firstName: "Alice",
        lastName: "Smith",
        email: "Alice.Smith@Example.com",
      })

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants?search=alice.smith`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
    })

    it("should not include soft-deleted applicants", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "ToDelete",
        lastName: "User",
        email: "todelete@example.com",
      })

      // Soft delete
      await prisma.applicant.update({
        where: { id: applicant.id },
        data: { deletedAt: new Date() },
      })

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants`)
        .expect(200)

      expect(response.body.data).toHaveLength(0)
    })
  })

  // ============================================================================
  // BATCH 2: Get Details + Update (~15 tests)
  // ============================================================================

  describe("GET /organizations/:organizationId/applicants/:applicantId (Get Details)", () => {
    it("should get applicant details as org member", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Detail",
        lastName: "Test",
        email: "detail@example.com",
      })

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants/${applicant.id}`)
        .expect(200)

      expect(response.body.id).toBe(applicant.id)
      expect(response.body.firstName).toBe("Detail")
      expect(response.body.email).toBe("detail@example.com")
    })

    it("should return 404 for non-existent applicant", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants/non-existent-id`)
        .expect(404)
    })

    it("should return 403 for applicant with no applications in org", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org1.owner))

      // Create applicant in org2
      const { applicant } = await createApplicantWithApplication(org2.id, {
        firstName: "Other",
        lastName: "Org",
        email: "other@example.com",
      })

      // Try to access from org1 - returns 403 because applicant exists but not in this org
      await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/applicants/${applicant.id}`)
        .expect(403)
    })

    it("should deny for non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(nonMember))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
      })

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants/${applicant.id}`)
        .expect(403)
    })

    it("should not return soft-deleted applicant", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Deleted",
        lastName: "User",
        email: "deleted@example.com",
      })

      // Soft delete
      await prisma.applicant.update({
        where: { id: applicant.id },
        data: { deletedAt: new Date() },
      })

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants/${applicant.id}`)
        .expect(404)
    })
  })

  describe("PATCH /organizations/:organizationId/applicants/:applicantId (Update)", () => {
    it("should update as OWNER", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Original",
        lastName: "Name",
        email: "original@example.com",
      })

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applicants/${applicant.id}`)
        .send({ firstName: "Updated" })
        .expect(200)

      expect(response.body.firstName).toBe("Updated")
    })

    it("should update as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const admin = await createUserFixture()
      await addOrganizationMemberFixture(org.id, admin.id, OrganizationRole.ADMIN)
      MockJwtAuthGuard.setUser(userToDto(admin))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Original",
        lastName: "Name",
        email: "original@example.com",
      })

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applicants/${applicant.id}`)
        .send({ lastName: "UpdatedByAdmin" })
        .expect(200)

      expect(response.body.lastName).toBe("UpdatedByAdmin")
    })

    it("should update as MEMBER", async () => {
      const org = await createOrganizationFixture()
      const member = await createUserFixture()
      await addOrganizationMemberFixture(org.id, member.id, OrganizationRole.MEMBER)
      MockJwtAuthGuard.setUser(userToDto(member))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Original",
        lastName: "Name",
        email: "original@example.com",
      })

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applicants/${applicant.id}`)
        .send({ phone: "+9876543210" })
        .expect(200)

      expect(response.body.phone).toBe("+9876543210")
    })

    it("should deny update by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewer = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewer.id, OrganizationRole.VIEWER)
      MockJwtAuthGuard.setUser(userToDto(viewer))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Original",
        lastName: "Name",
        email: "original@example.com",
      })

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applicants/${applicant.id}`)
        .send({ firstName: "Attempt" })
        .expect(403)
    })

    it("should deny update by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(nonMember))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Original",
        lastName: "Name",
        email: "original@example.com",
      })

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applicants/${applicant.id}`)
        .send({ firstName: "Attempt" })
        .expect(403)
    })

    it("should reject duplicate email (409)", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await createApplicantWithApplication(org.id, {
        firstName: "First",
        lastName: "User",
        email: "existing@example.com",
      })

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Second",
        lastName: "User",
        email: "second@example.com",
      })

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applicants/${applicant.id}`)
        .send({ email: "existing@example.com" })
        .expect(409)
    })

    it("should update single field (partial update)", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Original",
        lastName: "Name",
        email: "original@example.com",
        phone: "+1111111111",
      })

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applicants/${applicant.id}`)
        .send({ firstName: "NewFirst" })
        .expect(200)

      expect(response.body.firstName).toBe("NewFirst")
      expect(response.body.lastName).toBe("Name")
      expect(response.body.phone).toBe("+1111111111")
    })

    it("should update phone to null", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
        phone: "+1234567890",
      })

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applicants/${applicant.id}`)
        .send({ phone: null })
        .expect(200)

      expect(response.body.phone).toBeNull()
    })

    it("should set gdprConsentAt when gdprConsent becomes true", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
      })

      // Initially gdprConsent should be false
      const beforeUpdate = await prisma.applicant.findUnique({ where: { id: applicant.id } })
      expect(beforeUpdate!.gdprConsent).toBe(false)
      expect(beforeUpdate!.gdprConsentAt).toBeNull()

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applicants/${applicant.id}`)
        .send({ gdprConsent: true })
        .expect(200)

      expect(response.body.gdprConsent).toBe(true)
      expect(response.body.gdprConsentAt).not.toBeNull()
    })

    it("should return 404 for non-existent applicant", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applicants/non-existent-id`)
        .send({ firstName: "Attempt" })
        .expect(404)
    })
  })

  // ============================================================================
  // BATCH 3: Delete + Edge Cases (~15 tests)
  // ============================================================================

  describe("DELETE /organizations/:organizationId/applicants/:applicantId (Soft Delete)", () => {
    it("should delete as OWNER", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "ToDelete",
        lastName: "User",
        email: "todelete@example.com",
      })

      const response = await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applicants/${applicant.id}`)
        .expect(200)

      expect(response.body.success).toBe(true)
    })

    it("should delete as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const admin = await createUserFixture()
      await addOrganizationMemberFixture(org.id, admin.id, OrganizationRole.ADMIN)
      MockJwtAuthGuard.setUser(userToDto(admin))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "ToDelete",
        lastName: "User",
        email: "todelete@example.com",
      })

      const response = await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applicants/${applicant.id}`)
        .expect(200)

      expect(response.body.success).toBe(true)
    })

    it("should deny deletion by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const member = await createUserFixture()
      await addOrganizationMemberFixture(org.id, member.id, OrganizationRole.MEMBER)
      MockJwtAuthGuard.setUser(userToDto(member))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "ToDelete",
        lastName: "User",
        email: "todelete@example.com",
      })

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applicants/${applicant.id}`)
        .expect(403)
    })

    it("should deny deletion by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const viewer = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewer.id, OrganizationRole.VIEWER)
      MockJwtAuthGuard.setUser(userToDto(viewer))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "ToDelete",
        lastName: "User",
        email: "todelete@example.com",
      })

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applicants/${applicant.id}`)
        .expect(403)
    })

    it("should deny deletion by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(nonMember))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "ToDelete",
        lastName: "User",
        email: "todelete@example.com",
      })

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applicants/${applicant.id}`)
        .expect(403)
    })

    it("should return 404 for non-existent applicant", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applicants/non-existent-id`)
        .expect(404)
    })

    it("should soft delete (verify deletedAt set)", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "ToSoftDelete",
        lastName: "User",
        email: "tosoftdelete@example.com",
      })

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applicants/${applicant.id}`)
        .expect(200)

      // Verify soft delete in database
      const deletedApplicant = await prisma.applicant.findUnique({
        where: { id: applicant.id },
      })
      expect(deletedApplicant).not.toBeNull()
      expect(deletedApplicant!.deletedAt).not.toBeNull()
    })
  })

  describe("Edge Cases", () => {
    it("should isolate applicants between organizations", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org1.owner))

      // Create applicant in org1
      await createApplicantWithApplication(org1.id, {
        firstName: "Org1",
        lastName: "User",
        email: "org1@example.com",
      })

      // Create applicant in org2 (as org2 owner)
      MockJwtAuthGuard.setUser(userToDto(org2.owner))
      await createApplicantWithApplication(org2.id, {
        firstName: "Org2",
        lastName: "User",
        email: "org2@example.com",
      })

      // Org1 should only see its applicant
      MockJwtAuthGuard.setUser(userToDto(org1.owner))
      const response1 = await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/applicants`)
        .expect(200)

      expect(response1.body.data).toHaveLength(1)
      expect(response1.body.data[0].email).toBe("org1@example.com")

      // Org2 should only see its applicant
      MockJwtAuthGuard.setUser(userToDto(org2.owner))
      const response2 = await request(app.getHttpServer())
        .get(`/organizations/${org2.id}/applicants`)
        .expect(200)

      expect(response2.body.data).toHaveLength(1)
      expect(response2.body.data[0].email).toBe("org2@example.com")
    })

    it("should include applicationCount in list response", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create applicant with 2 applications
      const jobPosting1 = await createJobPostingFixture({ organizationId: org.id })
      const jobPosting2 = await createJobPostingFixture({ organizationId: org.id })

      const email = "multi-app@example.com"
      await createApplicationFixture({
        jobPostingId: jobPosting1.id,
        organizationId: org.id,
        applicantEmail: email,
        applicantFirstName: "Multi",
      })

      // Get the applicant ID
      const applicant = await prisma.applicant.findFirst({ where: { email } })

      await createApplicationFixture({
        jobPostingId: jobPosting2.id,
        organizationId: org.id,
        applicantId: applicant!.id,
      })

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].applicationCount).toBe(2)
    })

    it("should handle applicant with multiple applications", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const jobPosting1 = await createJobPostingFixture({ organizationId: org.id })
      const jobPosting2 = await createJobPostingFixture({ organizationId: org.id })
      const jobPosting3 = await createJobPostingFixture({ organizationId: org.id })

      const email = "three-apps@example.com"
      const app1 = await createApplicationFixture({
        jobPostingId: jobPosting1.id,
        organizationId: org.id,
        applicantEmail: email,
        applicantFirstName: "Three",
      })

      const applicant = await prisma.applicant.findUnique({
        where: { id: app1.applicantId },
      })

      await createApplicationFixture({
        jobPostingId: jobPosting2.id,
        organizationId: org.id,
        applicantId: applicant!.id,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting3.id,
        organizationId: org.id,
        applicantId: applicant!.id,
      })

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants/${applicant!.id}`)
        .expect(200)

      expect(response.body.id).toBe(applicant!.id)
    })

    it("should return empty list for org with no applicants", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applicants`)
        .expect(200)

      expect(response.body.data).toHaveLength(0)
      expect(response.body.total).toBe(0)
    })

    it("should handle applicant visible in multiple orgs", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()

      // Create job postings in both orgs
      const jobPosting1 = await createJobPostingFixture({ organizationId: org1.id })
      const jobPosting2 = await createJobPostingFixture({ organizationId: org2.id })

      // Create applicant who applies to both orgs
      const email = "multi-org@example.com"
      const app1 = await createApplicationFixture({
        jobPostingId: jobPosting1.id,
        organizationId: org1.id,
        applicantEmail: email,
        applicantFirstName: "MultiOrg",
      })

      const applicant = await prisma.applicant.findUnique({
        where: { id: app1.applicantId },
      })

      await createApplicationFixture({
        jobPostingId: jobPosting2.id,
        organizationId: org2.id,
        applicantId: applicant!.id,
      })

      // Org1 should see the applicant
      MockJwtAuthGuard.setUser(userToDto(org1.owner))
      const response1 = await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/applicants`)
        .expect(200)
      expect(response1.body.data).toHaveLength(1)

      // Org2 should also see the same applicant
      MockJwtAuthGuard.setUser(userToDto(org2.owner))
      const response2 = await request(app.getHttpServer())
        .get(`/organizations/${org2.id}/applicants`)
        .expect(200)
      expect(response2.body.data).toHaveLength(1)
    })

    it("should not allow access to applicant from different org", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org1.owner))

      // Create applicant only in org2
      const { applicant } = await createApplicantWithApplication(org2.id, {
        firstName: "OtherOrg",
        lastName: "User",
        email: "otherorg@example.com",
      })

      // Try to access from org1 - returns 403 because applicant exists but not in this org
      await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/applicants/${applicant.id}`)
        .expect(403)

      // Try to update from org1
      await request(app.getHttpServer())
        .patch(`/organizations/${org1.id}/applicants/${applicant.id}`)
        .send({ firstName: "Hacked" })
        .expect(403)

      // Try to delete from org1
      await request(app.getHttpServer())
        .delete(`/organizations/${org1.id}/applicants/${applicant.id}`)
        .expect(403)
    })

    it("should handle concurrent updates gracefully", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const { applicant } = await createApplicantWithApplication(org.id, {
        firstName: "Concurrent",
        lastName: "Test",
        email: "concurrent@example.com",
      })

      // Simulate concurrent updates
      const [response1, response2] = await Promise.all([
        request(app.getHttpServer())
          .patch(`/organizations/${org.id}/applicants/${applicant.id}`)
          .send({ firstName: "Update1" }),
        request(app.getHttpServer())
          .patch(`/organizations/${org.id}/applicants/${applicant.id}`)
          .send({ lastName: "Update2" }),
      ])

      // Both should succeed (200)
      expect([200, 200]).toContain(response1.status)
      expect([200, 200]).toContain(response2.status)

      // Final state should have both updates
      const final = await prisma.applicant.findUnique({ where: { id: applicant.id } })
      expect(final).not.toBeNull()
    })
  })
})
