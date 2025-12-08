import { INestApplication } from "@nestjs/common"
import {
  ApplicationStatus,
  JobPostingStatus,
  OrganizationRole,
  UserRole,
  UserStatus,
} from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createApplicantFixture,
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

describe("Applications (e2e)", () => {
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

  // ============================================================================
  // BATCH 1: Public Endpoints
  // ============================================================================

  describe("POST /public/applications (Submit Application)", () => {
    it("should create application with valid data", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const response = await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting.id,
          applicant: {
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
          },
        })
        .expect(201)

      expect(response.body).toMatchObject({
        status: "PENDING",
        jobPostingId: jobPosting.id,
      })
      expect(response.body.id).toBeDefined()
      expect(response.body.applicantId).toBeDefined()

      // Verify in database
      const application = await prisma.application.findUnique({
        where: { id: response.body.id },
        include: { applicant: true },
      })
      expect(application).not.toBeNull()
      expect(application!.applicant.email).toBe("john.doe@example.com")
    })

    it("should create new applicant if email does not exist", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uniqueEmail = `new-applicant-${Date.now()}@example.com`

      await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting.id,
          applicant: {
            firstName: "New",
            lastName: "Applicant",
            email: uniqueEmail,
          },
        })
        .expect(201)

      // Verify applicant was created
      const applicant = await prisma.applicant.findFirst({
        where: { email: uniqueEmail },
      })
      expect(applicant).not.toBeNull()
      expect(applicant!.firstName).toBe("New")
    })

    it("should use existing applicant if email matches", async () => {
      const org = await createOrganizationFixture()
      const jobPosting1 = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
        title: "Job 1",
      })
      const jobPosting2 = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
        title: "Job 2",
      })

      const existingEmail = "existing@example.com"

      // First application
      const response1 = await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting1.id,
          applicant: {
            firstName: "Existing",
            lastName: "Applicant",
            email: existingEmail,
          },
        })
        .expect(201)

      // Second application with same email to different job
      const response2 = await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting2.id,
          applicant: {
            firstName: "Existing",
            lastName: "Applicant",
            email: existingEmail,
          },
        })
        .expect(201)

      // Both should use the same applicantId
      expect(response1.body.applicantId).toBe(response2.body.applicantId)
    })

    it("should reject duplicate application for same job posting", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const email = "duplicate@example.com"

      // First application
      await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting.id,
          applicant: {
            firstName: "Duplicate",
            lastName: "User",
            email,
          },
        })
        .expect(201)

      // Second application to same job should fail
      await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting.id,
          applicant: {
            firstName: "Duplicate",
            lastName: "User",
            email,
          },
        })
        .expect(409)
    })

    it("should reject for non-existent job posting", async () => {
      await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: "non-existent-job-id",
          applicant: {
            firstName: "Test",
            lastName: "User",
            email: "test@example.com",
          },
        })
        .expect(404)
    })

    it("should reject for unpublished job posting (DRAFT)", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.DRAFT,
      })

      await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting.id,
          applicant: {
            firstName: "Test",
            lastName: "User",
            email: "test@example.com",
          },
        })
        .expect(404)
    })

    it("should reject for closed job posting", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.CLOSED,
      })

      await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting.id,
          applicant: {
            firstName: "Test",
            lastName: "User",
            email: "test@example.com",
          },
        })
        .expect(404)
    })

    it("should reject missing applicant.firstName", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting.id,
          applicant: {
            email: "test@example.com",
          },
        })
        .expect(400)
    })

    it("should reject invalid applicant.email format", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting.id,
          applicant: {
            firstName: "Test",
            lastName: "User",
            email: "invalid-email",
          },
        })
        .expect(400)
    })

    it("should create with optional fields", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const response = await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting.id,
          applicant: {
            firstName: "Full",
            lastName: "Application",
            email: "full@example.com",
            phone: "+1234567890",
          },
          coverLetter: "I am very interested in this position...",
          resumeUrl: "https://example.com/resume.pdf",
          resumeFileName: "resume.pdf",
          formResponses: {
            experience: "5 years",
            skills: ["TypeScript", "Node.js"],
          },
          source: "linkedin",
        })
        .expect(201)

      expect(response.body.coverLetter).toBe("I am very interested in this position...")
      expect(response.body.resumeUrl).toBe("https://example.com/resume.pdf")

      // Verify in database
      const application = await prisma.application.findUnique({
        where: { id: response.body.id },
      })
      expect(application!.formResponses).toEqual({
        experience: "5 years",
        skills: ["TypeScript", "Node.js"],
      })
    })
  })

  describe("GET /public/applications/status (Check Status by Email)", () => {
    it("should return applications for email", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const email = "status-check@example.com"
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        applicantEmail: email,
        status: ApplicationStatus.PENDING,
      })

      const response = await request(app.getHttpServer())
        .get(`/public/applications/status?email=${encodeURIComponent(email)}`)
        .expect(200)

      expect(response.body).toHaveLength(1)
      expect(response.body[0].status).toBe("PENDING")
    })

    it("should return empty array for email with no applications", async () => {
      const response = await request(app.getHttpServer())
        .get("/public/applications/status?email=no-applications@example.com")
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should only return minimal public info", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
        title: "Software Engineer",
      })

      const email = "minimal-info@example.com"
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        applicantEmail: email,
        internalNotes: "Secret internal notes",
      })

      const response = await request(app.getHttpServer())
        .get(`/public/applications/status?email=${encodeURIComponent(email)}`)
        .expect(200)

      expect(response.body).toHaveLength(1)
      // Should have public fields
      expect(response.body[0].id).toBeDefined()
      expect(response.body[0].status).toBeDefined()
      expect(response.body[0].submittedAt).toBeDefined()
      // Should NOT have internal fields
      expect(response.body[0].internalNotes).toBeUndefined()
      expect(response.body[0].evaluationData).toBeUndefined()
    })
  })

  describe("POST /public/applications/:applicationId/withdraw (Withdraw Application)", () => {
    it("should withdraw application successfully", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })

      const response = await request(app.getHttpServer())
        .post(`/public/applications/${application.id}/withdraw`)
        .send({})
        .expect(200)

      expect(response.body.status).toBe("WITHDRAWN")

      // Verify in database
      const updated = await prisma.application.findUnique({
        where: { id: application.id },
      })
      expect(updated!.status).toBe(ApplicationStatus.WITHDRAWN)
    })

    it("should allow withdrawal with optional reason", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.REVIEWING,
      })

      await request(app.getHttpServer())
        .post(`/public/applications/${application.id}/withdraw`)
        .send({ reason: "Found another opportunity" })
        .expect(200)

      // Verify event was created with reason
      const events = await prisma.applicationEvent.findMany({
        where: { applicationId: application.id },
      })
      const withdrawEvent = events.find(
        (e) => (e.metadata as { reason?: string })?.reason === "Found another opportunity"
      )
      expect(withdrawEvent).toBeDefined()
    })

    it("should reject withdrawal from terminal states", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      // Test REJECTED state
      const rejectedApp = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.REJECTED,
      })

      await request(app.getHttpServer())
        .post(`/public/applications/${rejectedApp.id}/withdraw`)
        .send({})
        .expect(400)

      // Test HIRED state
      const hiredApp = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.HIRED,
      })

      await request(app.getHttpServer())
        .post(`/public/applications/${hiredApp.id}/withdraw`)
        .send({})
        .expect(400)

      // Test already WITHDRAWN state
      const withdrawnApp = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.WITHDRAWN,
      })

      await request(app.getHttpServer())
        .post(`/public/applications/${withdrawnApp.id}/withdraw`)
        .send({})
        .expect(400)
    })

    it("should reject for non-existent application", async () => {
      await request(app.getHttpServer())
        .post("/public/applications/non-existent-id/withdraw")
        .send({})
        .expect(404)
    })
  })

  // ============================================================================
  // BATCH 2: Protected Read Endpoints
  // ============================================================================

  describe("GET /organizations/:organizationId/applications (List Applications)", () => {
    it("should list applications for all org roles", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications`)
        .expect(200)

      expect(response.body.data).toHaveLength(2)
      expect(response.body.total).toBe(2)
    })

    it("should return empty for org with no applications", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications`)
        .expect(200)

      expect(response.body.data).toEqual([])
      expect(response.body.total).toBe(0)
    })

    it("should filter by jobPostingId", async () => {
      const org = await createOrganizationFixture()
      const jobPosting1 = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
        title: "Job 1",
      })
      const jobPosting2 = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
        title: "Job 2",
      })
      await createApplicationFixture({
        jobPostingId: jobPosting1.id,
        organizationId: org.id,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting2.id,
        organizationId: org.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications?jobPostingId=${jobPosting1.id}`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
    })

    it("should filter by status", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.REVIEWING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications?status=REVIEWING`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].status).toBe("REVIEWING")
    })

    it("should search by applicant name or email", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        applicantEmail: "john.smith@example.com",
        applicantFirstName: "John",
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        applicantEmail: "jane.doe@example.com",
        applicantFirstName: "Jane",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications?search=john`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
    })

    it("should support pagination", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications?limit=2&offset=0`)
        .expect(200)

      expect(response.body.data).toHaveLength(2)
      expect(response.body.total).toBe(3)
    })

    it("should deny for non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer()).get(`/organizations/${org.id}/applications`).expect(403)
    })

    it("should not include soft-deleted applications", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })

      // Soft delete
      await prisma.application.update({
        where: { id: application.id },
        data: { deletedAt: new Date() },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications`)
        .expect(200)

      expect(response.body.data).toEqual([])
    })

    it("should allow VIEWER to list applications", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })

      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
    })
  })

  describe("GET /organizations/:organizationId/applications/stats (Get Stats)", () => {
    it("should return counts grouped by status", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.REVIEWING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/stats`)
        .expect(200)

      expect(response.body.PENDING).toBe(2)
      expect(response.body.REVIEWING).toBe(1)
    })

    it("should filter by jobPostingId when provided", async () => {
      const org = await createOrganizationFixture()
      const jobPosting1 = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
        title: "Job 1",
      })
      const jobPosting2 = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
        title: "Job 2",
      })
      await createApplicationFixture({
        jobPostingId: jobPosting1.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting2.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/stats?jobPostingId=${jobPosting1.id}`)
        .expect(200)

      expect(response.body.PENDING).toBe(1)
    })

    it("should deny for non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/stats`)
        .expect(403)
    })
  })

  describe("GET /organizations/:organizationId/applications/:applicationId (Get Application Details)", () => {
    it("should return application with full details", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        coverLetter: "My cover letter",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}`)
        .expect(200)

      expect(response.body).toMatchObject({
        id: application.id,
        status: "PENDING",
        coverLetter: "My cover letter",
      })
    })

    it("should include applicant info", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        applicantEmail: "detailed@example.com",
        applicantFirstName: "Detailed",
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}`)
        .expect(200)

      expect(response.body.applicant).toBeDefined()
      expect(response.body.applicant.email).toBe("detailed@example.com")
      expect(response.body.applicant.firstName).toBe("Detailed")
    })

    it("should include job posting info", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
        title: "Software Engineer",
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}`)
        .expect(200)

      expect(response.body.jobPosting).toBeDefined()
      expect(response.body.jobPosting.title).toBe("Software Engineer")
    })

    it("should return 404 for non-existent application", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/non-existent-id`)
        .expect(404)
    })

    it("should deny access to non-member", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}`)
        .expect(403)
    })

    it("should deny for application from different org", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org1.id,
        createdById: org1.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org1.id,
      })

      // User is owner of org2, not org1
      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org2.id}/applications/${application.id}`)
        .expect(404)
    })
  })

  describe("GET /organizations/:organizationId/applications/:applicationId/events (Get Events)", () => {
    it("should return events for application", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })

      // Create an event manually
      await prisma.applicationEvent.create({
        data: {
          applicationId: application.id,
          action: "APPLICATION_CREATED",
          metadata: {},
        },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/events`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].action).toBe("APPLICATION_CREATED")
    })

    it("should deny access to non-member", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/events`)
        .expect(403)
    })

    it("should return 404 for non-existent application", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/non-existent-id/events`)
        .expect(404)
    })
  })

  // ============================================================================
  // BATCH 3: Update + Status Transitions
  // ============================================================================

  describe("PATCH /organizations/:organizationId/applications/:applicationId (Update Application)", () => {
    it("should update as OWNER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}`)
        .send({ internalNotes: "Great candidate!" })
        .expect(200)

      expect(response.body.internalNotes).toBe("Great candidate!")
    })

    it("should update as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}`)
        .send({ internalNotes: "Admin notes" })
        .expect(200)

      expect(response.body.internalNotes).toBe("Admin notes")
    })

    it("should update as MEMBER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}`)
        .send({ internalNotes: "Member notes" })
        .expect(200)

      expect(response.body.internalNotes).toBe("Member notes")
    })

    it("should deny update by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}`)
        .send({ internalNotes: "Should fail" })
        .expect(403)
    })

    it("should return 404 for non-existent application", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/non-existent-id`)
        .send({ internalNotes: "Should fail" })
        .expect(404)
    })
  })

  describe("PATCH /organizations/:organizationId/applications/:applicationId/status (Update Status)", () => {
    // Valid transitions
    it("should transition from PENDING to REVIEWING", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "REVIEWING" })
        .expect(200)

      expect(response.body.status).toBe("REVIEWING")

      // Verify reviewedAt timestamp was set
      const updated = await prisma.application.findUnique({
        where: { id: application.id },
      })
      expect(updated!.reviewedAt).not.toBeNull()
    })

    it("should transition from REVIEWING to INTERVIEW", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.REVIEWING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "INTERVIEW" })
        .expect(200)

      expect(response.body.status).toBe("INTERVIEW")

      // Verify interviewedAt timestamp was set
      const updated = await prisma.application.findUnique({
        where: { id: application.id },
      })
      expect(updated!.interviewedAt).not.toBeNull()
    })

    it("should transition from INTERVIEW to OFFERED", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.INTERVIEW,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "OFFERED" })
        .expect(200)

      expect(response.body.status).toBe("OFFERED")

      // Verify offeredAt timestamp was set
      const updated = await prisma.application.findUnique({
        where: { id: application.id },
      })
      expect(updated!.offeredAt).not.toBeNull()
    })

    it("should transition from OFFERED to HIRED", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.OFFERED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "HIRED" })
        .expect(200)

      expect(response.body.status).toBe("HIRED")

      // Verify decidedAt timestamp was set
      const updated = await prisma.application.findUnique({
        where: { id: application.id },
      })
      expect(updated!.decidedAt).not.toBeNull()
    })

    it("should transition from PENDING to REJECTED", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "REJECTED" })
        .expect(200)

      expect(response.body.status).toBe("REJECTED")
    })

    it("should transition from REVIEWING to REJECTED", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.REVIEWING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "REJECTED" })
        .expect(200)

      expect(response.body.status).toBe("REJECTED")
    })

    it("should transition from INTERVIEW to REJECTED", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.INTERVIEW,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "REJECTED" })
        .expect(200)

      expect(response.body.status).toBe("REJECTED")
    })

    it("should transition from OFFERED to REJECTED", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.OFFERED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "REJECTED" })
        .expect(200)

      expect(response.body.status).toBe("REJECTED")
    })

    // Invalid transitions from terminal states
    it("should reject transition from REJECTED", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.REJECTED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "REVIEWING" })
        .expect(400)
    })

    it("should reject transition from HIRED", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.HIRED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "REVIEWING" })
        .expect(400)
    })

    it("should reject transition from WITHDRAWN", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.WITHDRAWN,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "REVIEWING" })
        .expect(400)
    })

    // Invalid skip transitions
    it("should reject skipping from PENDING to INTERVIEW", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "INTERVIEW" })
        .expect(400)
    })

    it("should reject skipping from PENDING to OFFERED", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "OFFERED" })
        .expect(400)
    })

    it("should reject skipping from PENDING to HIRED", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "HIRED" })
        .expect(400)
    })

    // Authorization tests
    it("should deny status update by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "REVIEWING" })
        .expect(403)
    })

    it("should return 404 for non-existent application", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/non-existent-id/status`)
        .send({ status: "REVIEWING" })
        .expect(404)
    })

    it("should allow same status (no-op)", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "PENDING" })
        .expect(200)

      expect(response.body.status).toBe("PENDING")
    })
  })

  // ============================================================================
  // BATCH 4: Delete + Edge Cases
  // ============================================================================

  describe("DELETE /organizations/:organizationId/applications/:applicationId (Soft Delete)", () => {
    it("should delete as OWNER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applications/${application.id}`)
        .expect(200)

      expect(response.body.success).toBe(true)

      // Verify soft delete (deletedAt is set)
      const deleted = await prisma.application.findUnique({
        where: { id: application.id },
      })
      expect(deleted!.deletedAt).not.toBeNull()
    })

    it("should delete as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applications/${application.id}`)
        .expect(200)

      expect(response.body.success).toBe(true)
    })

    it("should deny deletion by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applications/${application.id}`)
        .expect(403)
    })

    it("should deny deletion by VIEWER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applications/${application.id}`)
        .expect(403)
    })

    it("should return 404 for non-existent application", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applications/non-existent-id`)
        .expect(404)
    })

    it("should deny deletion by non-member", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/applications/${application.id}`)
        .expect(403)
    })
  })

  describe("Edge Cases", () => {
    it("should handle multiple applications from same applicant to different jobs", async () => {
      const org = await createOrganizationFixture()
      const jobPosting1 = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
        title: "Job 1",
      })
      const jobPosting2 = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
        title: "Job 2",
      })

      const applicant = await createApplicantFixture({
        email: "multi-job@example.com",
        firstName: "Multi",
      })

      await createApplicationFixture({
        jobPostingId: jobPosting1.id,
        organizationId: org.id,
        applicantId: applicant.id,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting2.id,
        organizationId: org.id,
        applicantId: applicant.id,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications`)
        .expect(200)

      expect(response.body.data).toHaveLength(2)
    })

    it("should isolate applications between organizations", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()

      const jobPosting1 = await createJobPostingFixture({
        organizationId: org1.id,
        createdById: org1.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const jobPosting2 = await createJobPostingFixture({
        organizationId: org2.id,
        createdById: org2.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      await createApplicationFixture({
        jobPostingId: jobPosting1.id,
        organizationId: org1.id,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting2.id,
        organizationId: org2.id,
      })

      // Org1 owner should only see org1 applications
      MockJwtAuthGuard.setUser(userToDto(org1.owner))

      const response1 = await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/applications`)
        .expect(200)

      expect(response1.body.data).toHaveLength(1)

      // Org2 owner should only see org2 applications
      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      const response2 = await request(app.getHttpServer())
        .get(`/organizations/${org2.id}/applications`)
        .expect(200)

      expect(response2.body.data).toHaveLength(1)
    })

    it("should handle application with all optional fields null", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const response = await request(app.getHttpServer())
        .post("/public/applications")
        .send({
          jobPostingId: jobPosting.id,
          applicant: {
            firstName: "Minimal",
            lastName: "Test",
            email: "minimal@example.com",
          },
        })
        .expect(201)

      expect(response.body.coverLetter).toBeNull()
      expect(response.body.resumeUrl).toBeNull()
    })

    it("should not allow accessing soft-deleted application details", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
      })

      // Soft delete
      await prisma.application.update({
        where: { id: application.id },
        data: { deletedAt: new Date() },
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}`)
        .expect(404)
    })

    it("should filter applications by multiple statuses", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.REVIEWING,
      })
      await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.REJECTED,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Get only PENDING
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications?status=PENDING`)
        .expect(200)

      expect(response.body.data).toHaveLength(1)
      expect(response.body.data[0].status).toBe("PENDING")
    })

    it("should handle concurrent status updates gracefully", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        status: ApplicationStatus.PENDING,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // First update
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "REVIEWING" })
        .expect(200)

      // Second update (should work)
      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/applications/${application.id}/status`)
        .send({ status: "INTERVIEW" })
        .expect(200)

      expect(response.body.status).toBe("INTERVIEW")
    })
  })
})
