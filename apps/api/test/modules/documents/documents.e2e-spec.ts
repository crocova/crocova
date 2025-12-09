import { INestApplication } from "@nestjs/common"
import { JobPostingStatus, OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createApplicationFixture,
  createJobPostingFixture,
  createOrganizationFixture,
  createUserFixture,
  uploadTestResume,
} from "../../fixtures"
import {
  cleanDatabase,
  cleanTestBucket,
  closeTestApp,
  createTestApp,
  MockJwtAuthGuard,
} from "../../utils"

describe("Documents (e2e)", () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  beforeEach(async () => {
    await cleanDatabase()
    await cleanTestBucket()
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
  // Public Upload URL Endpoint
  // ============================================================================

  describe("POST /public/documents/upload-url", () => {
    it("should return presigned upload URL with valid input", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const response = await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          fileName: "resume.pdf",
          contentType: "application/pdf",
          fileSize: 1024 * 1024, // 1MB
          jobPostingId: jobPosting.id,
        })
        .expect(201)

      expect(response.body.uploadUrl).toBeDefined()
      expect(response.body.uploadUrl).toContain("http")
      expect(response.body.key).toBeDefined()
      expect(response.body.key).toContain("resumes/")
      expect(response.body.key).toContain(jobPosting.id)
      expect(response.body.expiresIn).toBeDefined()
      expect(typeof response.body.expiresIn).toBe("number")
    })

    it("should accept DOC content type", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const response = await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          fileName: "resume.doc",
          contentType: "application/msword",
          fileSize: 500 * 1024, // 500KB
          jobPostingId: jobPosting.id,
        })
        .expect(201)

      expect(response.body.uploadUrl).toBeDefined()
    })

    it("should accept DOCX content type", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const response = await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          fileName: "resume.docx",
          contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          fileSize: 500 * 1024, // 500KB
          jobPostingId: jobPosting.id,
        })
        .expect(201)

      expect(response.body.uploadUrl).toBeDefined()
    })

    it("should reject invalid content type", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          fileName: "resume.txt",
          contentType: "text/plain",
          fileSize: 1024,
          jobPostingId: jobPosting.id,
        })
        .expect(400)
    })

    it("should reject file size exceeding 10MB", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          fileName: "large-resume.pdf",
          contentType: "application/pdf",
          fileSize: 11 * 1024 * 1024, // 11MB - exceeds 10MB limit
          jobPostingId: jobPosting.id,
        })
        .expect(400)
    })

    it("should reject missing fileName", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          contentType: "application/pdf",
          fileSize: 1024,
          jobPostingId: jobPosting.id,
        })
        .expect(400)
    })

    it("should reject missing contentType", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          fileName: "resume.pdf",
          fileSize: 1024,
          jobPostingId: jobPosting.id,
        })
        .expect(400)
    })

    it("should reject missing fileSize", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          fileName: "resume.pdf",
          contentType: "application/pdf",
          jobPostingId: jobPosting.id,
        })
        .expect(400)
    })

    it("should reject missing jobPostingId", async () => {
      await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          fileName: "resume.pdf",
          contentType: "application/pdf",
          fileSize: 1024,
        })
        .expect(400)
    })

    it("should sanitize file name with special characters", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const response = await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          fileName: "my résumé (2024).pdf",
          contentType: "application/pdf",
          fileSize: 1024,
          jobPostingId: jobPosting.id,
        })
        .expect(201)

      // Key should have sanitized filename
      expect(response.body.key).toBeDefined()
      expect(response.body.key).not.toContain(" ")
      expect(response.body.key).not.toContain("(")
      expect(response.body.key).not.toContain(")")
    })
  })

  // ============================================================================
  // Resume Download URL Endpoint (Authenticated)
  // ============================================================================

  describe("GET /organizations/:organizationId/applications/:applicationId/resume", () => {
    it("should return download URL as OWNER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      // Upload a test resume
      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume`)
        .expect(200)

      expect(response.body.downloadUrl).toBeDefined()
      expect(response.body.downloadUrl).toContain("http")
      expect(response.body.fileName).toBe(uploadedResume.fileName)
      expect(response.body.expiresIn).toBeDefined()
    })

    it("should return download URL as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume`)
        .expect(200)

      expect(response.body.downloadUrl).toBeDefined()
    })

    it("should return download URL as MEMBER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume`)
        .expect(200)

      expect(response.body.downloadUrl).toBeDefined()
    })

    it("should return download URL as VIEWER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume`)
        .expect(200)

      expect(response.body.downloadUrl).toBeDefined()
    })

    it("should reject non-member (403)", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      const nonMember = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume`)
        .expect(403)
    })

    it("should return 404 for non-existent application", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/non-existent-id/resume`)
        .expect(404)
    })

    it("should return 404 for application without resume", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      // Create application without resume
      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: undefined,
        resumeFileName: undefined,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume`)
        .expect(404)
    })

    it("should deny access to application from different organization", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()

      const jobPosting = await createJobPostingFixture({
        organizationId: org1.id,
        createdById: org1.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org1.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      // User is owner of org2, not org1
      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org2.id}/applications/${application.id}/resume`)
        .expect(404)
    })
  })

  // ============================================================================
  // Resume Stream Download Endpoint (Authenticated)
  // ============================================================================

  describe("GET /organizations/:organizationId/applications/:applicationId/resume/download", () => {
    it("should stream file with correct Content-Type for PDF", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume/download`)
        .expect(200)

      expect(response.headers["content-type"]).toBe("application/pdf")
      expect(response.headers["content-disposition"]).toContain("attachment")
      expect(response.headers["content-disposition"]).toContain(
        encodeURIComponent(uploadedResume.fileName)
      )
    })

    it("should set Content-Length header", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume/download`)
        .expect(200)

      expect(response.headers["content-length"]).toBeDefined()
      expect(parseInt(response.headers["content-length"])).toBeGreaterThan(0)
    })

    it("should return actual file content", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume/download`)
        .expect(200)
        .buffer()

      // PDF files start with %PDF
      expect(response.body.toString().startsWith("%PDF")).toBe(true)
    })

    it("should allow download as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume/download`)
        .expect(200)
    })

    it("should allow download as VIEWER", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume/download`)
        .expect(200)
    })

    it("should reject non-member (403)", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      const nonMember = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume/download`)
        .expect(403)
    })

    it("should return 404 for non-existent application", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/non-existent-id/resume/download`)
        .expect(404)
    })

    it("should return 404 for application without resume", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const application = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: undefined,
        resumeFileName: undefined,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${application.id}/resume/download`)
        .expect(404)
    })
  })

  // ============================================================================
  // Edge Cases
  // ============================================================================

  describe("Edge Cases", () => {
    it("should isolate documents between organizations", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()

      const jobPosting1 = await createJobPostingFixture({
        organizationId: org1.id,
        createdById: org1.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      const uploadedResume = await uploadTestResume(jobPosting1.id, "pdf")

      const application = await createApplicationFixture({
        jobPostingId: jobPosting1.id,
        organizationId: org1.id,
        resumeUrl: uploadedResume.key,
        resumeFileName: uploadedResume.fileName,
      })

      // Org1 owner can access
      MockJwtAuthGuard.setUser(userToDto(org1.owner))
      await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/applications/${application.id}/resume`)
        .expect(200)

      // Org2 owner cannot access org1's application
      MockJwtAuthGuard.setUser(userToDto(org2.owner))
      await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/applications/${application.id}/resume`)
        .expect(403)
    })

    it("should handle multiple file types correctly", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      // Test PDF
      const pdfResume = await uploadTestResume(jobPosting.id, "pdf")
      const pdfApp = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: pdfResume.key,
        resumeFileName: pdfResume.fileName,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const pdfResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${pdfApp.id}/resume/download`)
        .expect(200)

      expect(pdfResponse.headers["content-type"]).toBe("application/pdf")

      // Test DOC
      const docResume = await uploadTestResume(jobPosting.id, "doc")
      const docApp = await createApplicationFixture({
        jobPostingId: jobPosting.id,
        organizationId: org.id,
        resumeUrl: docResume.key,
        resumeFileName: docResume.fileName,
      })

      const docResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/applications/${docApp.id}/resume/download`)
        .expect(200)

      expect(docResponse.headers["content-type"]).toBe("application/msword")
    })

    it("should generate unique keys for same file name", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        createdById: org.owner.id,
        status: JobPostingStatus.PUBLISHED,
      })

      // Request two upload URLs with same file name
      const response1 = await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          fileName: "resume.pdf",
          contentType: "application/pdf",
          fileSize: 1024,
          jobPostingId: jobPosting.id,
        })
        .expect(201)

      const response2 = await request(app.getHttpServer())
        .post("/public/documents/upload-url")
        .send({
          fileName: "resume.pdf",
          contentType: "application/pdf",
          fileSize: 1024,
          jobPostingId: jobPosting.id,
        })
        .expect(201)

      // Keys should be different (unique IDs)
      expect(response1.body.key).not.toBe(response2.body.key)
    })
  })
})
