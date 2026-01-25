import { INestApplication } from "@nestjs/common"
import { JobPostingStatus, OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  addQuestionGroupToJobPostingFixture,
  createJobPostingFixture,
  createJobQuestionGroupFixture,
  createOrganizationFixture,
  createUserFixture,
} from "../../fixtures"
import { ensureTestCountryFixture } from "../../fixtures/location.fixture"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  MockJwtAuthGuard,
  MockPermissionsGuard,
} from "../../utils"

describe("Job Posting Versions (e2e)", () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp()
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
  // GET /organizations/:organizationId/job-postings/:jobPostingId/versions
  // ============================================================================

  describe("GET /organizations/:organizationId/job-postings/:jobPostingId/versions", () => {
    it("should return empty array when job posting has no versions", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should create version on job posting update", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Update the job posting (this should create a version)
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Updated Title" })
        .expect(200)

      // Check versions
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)

      expect(response.body).toHaveLength(1)
      expect(response.body[0].changeType).toBe("UPDATE")
    })

    it("should create version on publish with changeType PUBLISH", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        status: JobPostingStatus.DRAFT,
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Publish the job posting via status update
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ status: "PUBLISHED" })
        .expect(200)

      // Check versions
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)

      expect(response.body).toHaveLength(1)
      expect(response.body[0].changeType).toBe("PUBLISH")
      // Note: Version captures state BEFORE the action, so status is still DRAFT
      expect(response.body[0].status).toBe("DRAFT")
    })

    it("should create version on close with changeType CLOSE", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        status: JobPostingStatus.PUBLISHED,
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Close the job posting
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ status: "CLOSED" })
        .expect(200)

      // Check versions
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)

      expect(response.body).toHaveLength(1)
      expect(response.body[0].changeType).toBe("CLOSE")
    })

    it("should return versions in newest-first order", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create multiple versions with updates
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "First Update" })
        .expect(200)

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Second Update" })
        .expect(200)

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Third Update" })
        .expect(200)

      // Check versions order
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)

      expect(response.body).toHaveLength(3)
      // Newest should be first (highest version number)
      expect(response.body[0].versionNumber).toBeGreaterThan(response.body[1].versionNumber)
      expect(response.body[1].versionNumber).toBeGreaterThan(response.body[2].versionNumber)
    })

    it("should return correct structure with all fields", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create a version
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Updated" })
        .expect(200)

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)

      expect(response.body[0]).toMatchObject({
        id: expect.any(String),
        versionNumber: expect.any(Number),
        changeType: "UPDATE",
        status: expect.any(String),
        title: expect.any(String),
        createdAt: expect.any(String),
      })
    })

    it("should include user attribution on versions", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create a version
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Updated" })
        .expect(200)

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)

      expect(response.body[0].userId).toBe(org.owner.id)
      expect(response.body[0].userName).toBe(org.owner.name)
    })

    it("should allow owner to view versions", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
    })

    it("should allow admin to view versions", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
    })

    it("should allow member to view versions", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
    })

    it("should allow viewer to view versions", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)
      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      const nonMemberUser = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(nonMemberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(403)
    })

    it("should return 404 for non-existent job posting", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/non-existent-id/versions`)
        .expect(404)
    })

    it("should return 404 for job posting in different organization", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org1.id })
      MockJwtAuthGuard.setUser(userToDto(org2.owner))

      // Try to access org1's job posting from org2
      await request(app.getHttpServer())
        .get(`/organizations/${org2.id}/job-postings/${jobPosting.id}/versions`)
        .expect(404)
    })

    it("should only return versions for the specific job posting", async () => {
      const org = await createOrganizationFixture()
      const jobPosting1 = await createJobPostingFixture({ organizationId: org.id })
      const jobPosting2 = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create version in job posting 1
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting1.id}`)
        .send({ title: "JP1 Update" })
        .expect(200)

      // Create version in job posting 2
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting2.id}`)
        .send({ title: "JP2 Update" })
        .expect(200)

      // Get versions for job posting 1 - should only see JP1's version
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting1.id}/versions`)
        .expect(200)

      expect(response.body).toHaveLength(1)
    })
  })

  // ============================================================================
  // POST /organizations/:organizationId/job-postings/:jobPostingId/versions/:versionId/restore
  // ============================================================================

  describe("POST /organizations/:organizationId/job-postings/:jobPostingId/versions/:versionId/restore", () => {
    it("should restore job posting content from version", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        title: "Original Title",
        description: "Original Description",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Update to create a version with original content
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Changed Title" })
        .expect(200)

      // Get the version ID
      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)

      const versionId = versionsResponse.body[0].id

      // Change content again
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Another Change", description: "Different Description" })
        .expect(200)

      // Restore from first version
      const restoreResponse = await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${versionId}/restore`
        )
        .expect(200)

      // The restored content should have the title from the version (before "Changed Title")
      expect(restoreResponse.body.title).toBe("Original Title")
      expect(restoreResponse.body.description).toBe("Original Description")
    })

    it("should NOT change job posting status on restore", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        status: JobPostingStatus.DRAFT,
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create a version (DRAFT status)
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "First" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Publish the job posting
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ status: "PUBLISHED" })
        .expect(200)

      // Verify it's published
      const published = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)
      expect(published.body.status).toBe("PUBLISHED")

      // Restore from DRAFT version
      const restoreResponse = await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${versionId}/restore`
        )
        .expect(200)

      // Status should still be PUBLISHED (not DRAFT)
      expect(restoreResponse.body.status).toBe("PUBLISHED")
    })

    it("should create backup version before restoring", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create initial version
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Version 1" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      expect(versionsResponse.body).toHaveLength(1)
      const versionId = versionsResponse.body[0].id

      // Make changes
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Version 2" })
        .expect(200)

      // Now we have 2 versions
      const beforeRestore = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      expect(beforeRestore.body).toHaveLength(2)

      // Restore from version 1
      await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${versionId}/restore`
        )
        .expect(200)

      // Should have 3 versions now (backup created before restore)
      const afterRestore = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      expect(afterRestore.body).toHaveLength(3)

      // The newest version should be the backup with changeSummary mentioning restore
      expect(afterRestore.body[0].changeSummary).toContain("version 1")
    })

    it("should restore locations from version snapshot", async () => {
      const org = await createOrganizationFixture()
      const testCountry = await ensureTestCountryFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        locations: [
          { countryId: testCountry.id, isRemote: false },
          { countryId: testCountry.id, isRemote: true },
        ],
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Verify initial locations
      const initial = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)
      expect(initial.body.locations).toHaveLength(2)

      // Create a version with original locations
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Update to trigger version" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Change locations to just one
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ locations: [{ countryId: testCountry.id, isRemote: false }] })
        .expect(200)

      // Verify locations changed
      const changed = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)
      expect(changed.body.locations).toHaveLength(1)

      // Restore from version with 2 locations
      const restoreResponse = await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${versionId}/restore`
        )
        .expect(200)

      // Locations should be restored
      expect(restoreResponse.body.locations).toHaveLength(2)
    })

    it("should restore question group references from version snapshot", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      const questionGroup1 = await createJobQuestionGroupFixture({
        organizationId: org.id,
        name: "Group 1",
      })
      const questionGroup2 = await createJobQuestionGroupFixture({
        organizationId: org.id,
        name: "Group 2",
      })
      const questionGroup3 = await createJobQuestionGroupFixture({
        organizationId: org.id,
        name: "Group 3",
      })

      // Add question groups to job posting
      await addQuestionGroupToJobPostingFixture(jobPosting.id, questionGroup1.id, 0)
      await addQuestionGroupToJobPostingFixture(jobPosting.id, questionGroup2.id, 1)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create a version with 2 question groups
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Update to trigger version" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Change question groups to just group 3
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ questionGroupReferences: [{ questionGroupId: questionGroup3.id, order: 0 }] })
        .expect(200)

      // Verify question groups changed
      const changed = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)
      expect(changed.body.questionGroupReferences).toHaveLength(1)

      // Restore from version with 2 question groups
      const restoreResponse = await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${versionId}/restore`
        )
        .expect(200)

      // Question groups should be restored
      expect(restoreResponse.body.questionGroupReferences).toHaveLength(2)
    })

    it("should restore previewLayout and fastTrack settings", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Verify initial settings
      const initial = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)
      expect(initial.body.previewLayout).toBe("CLASSIC")
      expect(initial.body.fastTrack).toBe(false)

      // Create a version with original settings
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Update to trigger version" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Change settings
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ previewLayout: "MODERN", fastTrack: true })
        .expect(200)

      // Verify settings changed
      const changed = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)
      expect(changed.body.previewLayout).toBe("MODERN")
      expect(changed.body.fastTrack).toBe(true)

      // Restore from version with original settings
      const restoreResponse = await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${versionId}/restore`
        )
        .expect(200)

      // Settings should be restored
      expect(restoreResponse.body.previewLayout).toBe("CLASSIC")
      expect(restoreResponse.body.fastTrack).toBe(false)
    })

    it("should return 404 for non-existent version", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/non-existent-id/restore`
        )
        .expect(404)
    })

    it("should return 404 for version from different job posting", async () => {
      const org = await createOrganizationFixture()
      const jobPosting1 = await createJobPostingFixture({ organizationId: org.id })
      const jobPosting2 = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create version in job posting 1
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting1.id}`)
        .send({ title: "JP1 Update" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting1.id}/versions`)
        .expect(200)
      const jp1VersionId = versionsResponse.body[0].id

      // Try to restore job posting 1's version on job posting 2 (should fail)
      await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting2.id}/versions/${jp1VersionId}/restore`
        )
        .expect(404)
    })

    it("should return 404 for version from different organization", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      const jobPosting1 = await createJobPostingFixture({ organizationId: org1.id })
      const jobPosting2 = await createJobPostingFixture({ organizationId: org2.id })

      // Create version in org1
      MockJwtAuthGuard.setUser(userToDto(org1.owner))
      await request(app.getHttpServer())
        .patch(`/organizations/${org1.id}/job-postings/${jobPosting1.id}`)
        .send({ title: "Org1 Update" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/job-postings/${jobPosting1.id}/versions`)
        .expect(200)
      const org1VersionId = versionsResponse.body[0].id

      // Try to restore org1's version in org2 (should fail with 404)
      MockJwtAuthGuard.setUser(userToDto(org2.owner))
      await request(app.getHttpServer())
        .post(
          `/organizations/${org2.id}/job-postings/${jobPosting2.id}/versions/${org1VersionId}/restore`
        )
        .expect(404)
    })

    it("should allow owner to restore", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create version
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Test" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${versionId}/restore`
        )
        .expect(200)
    })

    it("should allow admin to restore", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      // Create version as owner
      MockJwtAuthGuard.setUser(userToDto(org.owner))
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Test" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Restore as admin
      MockJwtAuthGuard.setUser(userToDto(adminUser))
      await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${versionId}/restore`
        )
        .expect(200)
    })

    it("should return 403 for member trying to restore when permission denied", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      // Create version as owner
      MockJwtAuthGuard.setUser(userToDto(org.owner))
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Test" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Try to restore as member (should fail)
      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()
      await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${versionId}/restore`
        )
        .expect(403)
    })

    it("should return 403 for viewer trying to restore when permission denied", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({ organizationId: org.id })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      // Create version as owner
      MockJwtAuthGuard.setUser(userToDto(org.owner))
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Test" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Try to restore as viewer (should fail)
      MockJwtAuthGuard.setUser(userToDto(viewerUser))
      MockPermissionsGuard.denyAll()
      await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${versionId}/restore`
        )
        .expect(403)
    })

    it("should handle multiple sequential restores", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        title: "Original",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create version 1 (original state)
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Title A" })
        .expect(200)

      const v1Response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      const v1Id = v1Response.body[0].id

      // Create version 2
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Title B" })
        .expect(200)

      const v2Response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      const v2Id = v2Response.body[0].id

      // Create version 3
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Title C" })
        .expect(200)

      // Restore to v1 (title should be "Original")
      const restore1 = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${v1Id}/restore`)
        .expect(200)
      expect(restore1.body.title).toBe("Original")

      // Restore to v2 (title should be "Title A")
      const restore2 = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${v2Id}/restore`)
        .expect(200)
      expect(restore2.body.title).toBe("Title A")
    })

    it("should preserve null values during restore", async () => {
      const org = await createOrganizationFixture()
      const jobPosting = await createJobPostingFixture({
        organizationId: org.id,
        description: "Has description",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create version with null internalNotes
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ title: "Update" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Add internal notes
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .send({ internalNotes: "Some notes" })
        .expect(200)

      // Verify notes were added
      const withNotes = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/job-postings/${jobPosting.id}`)
        .expect(200)
      expect(withNotes.body.internalNotes).toBe("Some notes")

      // Restore from version without notes
      const restoreResponse = await request(app.getHttpServer())
        .post(
          `/organizations/${org.id}/job-postings/${jobPosting.id}/versions/${versionId}/restore`
        )
        .expect(200)

      // Internal notes should be null/empty
      expect(restoreResponse.body.internalNotes).toBeFalsy()
    })
  })
})
