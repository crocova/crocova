import { INestApplication } from "@nestjs/common"
import { CareerPageStatus, OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createCareerPageFixture,
  createOrganizationFixture,
  createPerkFixture,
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

describe("Career Page Versions (e2e)", () => {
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
  // GET /organizations/:organizationId/career-page/versions
  // ============================================================================

  describe("GET /organizations/:organizationId/career-page/versions", () => {
    it("should return empty array when no versions exist", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should create version on career page update", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Update the career page (this should create a version)
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Updated Headline" })
        .expect(200)

      // Check versions
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)

      expect(response.body).toHaveLength(1)
      expect(response.body[0].changeType).toBe("UPDATE")
    })

    it("should create version on publish with changeType PUBLISH", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id, status: CareerPageStatus.DRAFT })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Publish the career page
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/publish`)
        .expect(200)

      // Check versions
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)

      expect(response.body).toHaveLength(1)
      expect(response.body[0].changeType).toBe("PUBLISH")
      // Note: Version captures state BEFORE the action, so status is still DRAFT
      expect(response.body[0].status).toBe("DRAFT")
    })

    it("should create version on unpublish with changeType UNPUBLISH", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id, status: CareerPageStatus.PUBLISHED })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Unpublish the career page
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/unpublish`)
        .expect(200)

      // Check versions
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)

      expect(response.body).toHaveLength(1)
      expect(response.body[0].changeType).toBe("UNPUBLISH")
    })

    it("should return versions in newest-first order", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create multiple versions with updates
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "First Update" })
        .expect(200)

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Second Update" })
        .expect(200)

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Third Update" })
        .expect(200)

      // Check versions order
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)

      expect(response.body).toHaveLength(3)
      // Newest should be first (highest version number)
      expect(response.body[0].versionNumber).toBeGreaterThan(response.body[1].versionNumber)
      expect(response.body[1].versionNumber).toBeGreaterThan(response.body[2].versionNumber)
    })

    it("should return correct structure with all fields", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create a version
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Updated" })
        .expect(200)

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)

      expect(response.body[0]).toMatchObject({
        id: expect.any(String),
        versionNumber: expect.any(Number),
        changeType: "UPDATE",
        status: expect.any(String),
        createdAt: expect.any(String),
      })
    })

    it("should allow owner to view versions", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
    })

    it("should allow admin to view versions", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)
      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
    })

    it("should allow member to view versions", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)
      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
    })

    it("should allow viewer to view versions", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)
      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const nonMemberUser = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(nonMemberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(403)
    })

    it("should only return versions for the specific organization", async () => {
      // Create two orgs with career pages
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org1.id })
      await createCareerPageFixture({ organizationId: org2.id })

      // Create version in org1
      MockJwtAuthGuard.setUser(userToDto(org1.owner))
      await request(app.getHttpServer())
        .patch(`/organizations/${org1.id}/career-page`)
        .send({ heroHeadline: "Org1 Update" })
        .expect(200)

      // Create version in org2
      MockJwtAuthGuard.setUser(userToDto(org2.owner))
      await request(app.getHttpServer())
        .patch(`/organizations/${org2.id}/career-page`)
        .send({ heroHeadline: "Org2 Update" })
        .expect(200)

      // Get versions for org1 - should only see org1's version
      MockJwtAuthGuard.setUser(userToDto(org1.owner))
      const response = await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/career-page/versions`)
        .expect(200)

      expect(response.body).toHaveLength(1)
    })
  })

  // ============================================================================
  // POST /organizations/:organizationId/career-page/versions/:versionId/restore
  // ============================================================================

  describe("POST /organizations/:organizationId/career-page/versions/:versionId/restore", () => {
    it("should restore career page content from version", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        heroHeadline: "Original Headline",
        heroSubheadline: "Original Subheadline",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Update to create a version with original content
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Changed Headline" })
        .expect(200)

      // Get the version ID
      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)

      const versionId = versionsResponse.body[0].id

      // Change content again
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Another Change", heroSubheadline: "Different Sub" })
        .expect(200)

      // Restore from first version
      const restoreResponse = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/versions/${versionId}/restore`)
        .expect(200)

      // The restored content should have the headline from the version (before "Changed Headline")
      expect(restoreResponse.body.heroHeadline).toBe("Original Headline")
    })

    it("should restore perks from version snapshot", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })

      // Create initial perks
      await createPerkFixture({
        careerPageId: careerPage.id,
        icon: "star",
        title: "Perk 1",
        description: "Description 1",
        order: 0,
      })
      await createPerkFixture({
        careerPageId: careerPage.id,
        icon: "heart",
        title: "Perk 2",
        description: "Description 2",
        order: 1,
      })

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Update to create a version with perks
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Updated" })
        .expect(200)

      // Get version ID
      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Delete perks (simulate changes)
      await prisma.careerPagePerk.deleteMany({ where: { careerPageId: careerPage.id } })

      // Verify perks are gone
      const beforeRestore = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page`)
        .expect(200)
      expect(beforeRestore.body.perks).toHaveLength(0)

      // Restore from version
      const restoreResponse = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/versions/${versionId}/restore`)
        .expect(200)

      // Perks should be restored
      expect(restoreResponse.body.perks).toHaveLength(2)
      expect(restoreResponse.body.perks[0].title).toBe("Perk 1")
      expect(restoreResponse.body.perks[1].title).toBe("Perk 2")
    })

    it("should NOT change career page status on restore", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        status: CareerPageStatus.DRAFT,
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create a version (DRAFT status)
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "First" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Publish the career page
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/publish`)
        .expect(200)

      // Verify it's published
      const published = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page`)
        .expect(200)
      expect(published.body.status).toBe("PUBLISHED")

      // Restore from DRAFT version
      const restoreResponse = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/versions/${versionId}/restore`)
        .expect(200)

      // Status should still be PUBLISHED (not DRAFT)
      expect(restoreResponse.body.status).toBe("PUBLISHED")
    })

    it("should create backup version before restoring", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create initial version
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Version 1" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
      expect(versionsResponse.body).toHaveLength(1)
      const versionId = versionsResponse.body[0].id

      // Make changes
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Version 2" })
        .expect(200)

      // Now we have 2 versions
      const beforeRestore = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
      expect(beforeRestore.body).toHaveLength(2)

      // Restore from version 1
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/versions/${versionId}/restore`)
        .expect(200)

      // Should have 3 versions now (backup created before restore)
      const afterRestore = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
      expect(afterRestore.body).toHaveLength(3)

      // The newest version should be the backup with changeSummary mentioning restore
      expect(afterRestore.body[0].changeSummary).toContain("before restoring")
    })

    it("should return 404 for non-existent version", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/versions/non-existent-id/restore`)
        .expect(404)
    })

    it("should return 404 for version from different organization", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org1.id })
      await createCareerPageFixture({ organizationId: org2.id })

      // Create version in org1
      MockJwtAuthGuard.setUser(userToDto(org1.owner))
      await request(app.getHttpServer())
        .patch(`/organizations/${org1.id}/career-page`)
        .send({ heroHeadline: "Org1" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org1.id}/career-page/versions`)
        .expect(200)
      const org1VersionId = versionsResponse.body[0].id

      // Try to restore org1's version in org2 (should fail with 404)
      MockJwtAuthGuard.setUser(userToDto(org2.owner))
      await request(app.getHttpServer())
        .post(`/organizations/${org2.id}/career-page/versions/${org1VersionId}/restore`)
        .expect(404)
    })

    it("should allow owner to restore", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create version
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Test" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/versions/${versionId}/restore`)
        .expect(200)
    })

    it("should allow admin to restore", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      // Create version as owner
      MockJwtAuthGuard.setUser(userToDto(org.owner))
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Test" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Restore as admin
      MockJwtAuthGuard.setUser(userToDto(adminUser))
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/versions/${versionId}/restore`)
        .expect(200)
    })

    it("should return 403 for member when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      // Create version as owner
      MockJwtAuthGuard.setUser(userToDto(org.owner))
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Test" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Try to restore as member (should fail)
      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/versions/${versionId}/restore`)
        .expect(403)
    })

    it("should return 403 for viewer when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      // Create version as owner
      MockJwtAuthGuard.setUser(userToDto(org.owner))
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Test" })
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Try to restore as viewer (should fail)
      MockJwtAuthGuard.setUser(userToDto(viewerUser))
      MockPermissionsGuard.denyAll()
      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/versions/${versionId}/restore`)
        .expect(403)
    })

    it("should correctly restore all fields (colors, hero, socialLinks)", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        primaryColor: "#ff0000",
        secondaryColor: "#00ff00",
        heroHeadline: "Original Hero",
        heroSubheadline: "Original Sub",
        aboutTitle: "About Us",
        aboutContent: "<p>Original about</p>",
        socialLinks: { twitter: "https://twitter.com/original" },
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create version with original content
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({ heroHeadline: "Changed" }) // Small change to trigger version
        .expect(200)

      const versionsResponse = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page/versions`)
        .expect(200)
      const versionId = versionsResponse.body[0].id

      // Change everything
      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({
          primaryColor: "#0000ff",
          secondaryColor: "#ff00ff",
          heroHeadline: "New Hero",
          heroSubheadline: "New Sub",
          aboutTitle: "New About",
          aboutContent: "<p>New content</p>",
          socialLinks: { linkedin: "https://linkedin.com/new" },
        })
        .expect(200)

      // Restore from first version
      const restoreResponse = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/versions/${versionId}/restore`)
        .expect(200)

      // Verify all fields are restored
      expect(restoreResponse.body.primaryColor).toBe("#ff0000")
      expect(restoreResponse.body.secondaryColor).toBe("#00ff00")
      expect(restoreResponse.body.heroHeadline).toBe("Original Hero")
      expect(restoreResponse.body.heroSubheadline).toBe("Original Sub")
      expect(restoreResponse.body.aboutTitle).toBe("About Us")
      expect(restoreResponse.body.aboutContent).toBe("<p>Original about</p>")
      expect(restoreResponse.body.socialLinks).toEqual({ twitter: "https://twitter.com/original" })
    })
  })
})
