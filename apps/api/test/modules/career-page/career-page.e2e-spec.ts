import { INestApplication } from "@nestjs/common"
import { CareerPageStatus, OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createCareerPageFixture,
  createOrganizationFixture,
  createPerksFixture,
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

describe("Career Page (e2e)", () => {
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

  describe("GET /organizations/:organizationId/career-page", () => {
    it("should return career page for org owner", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page`)
        .expect(200)

      expect(response.body).toMatchObject({
        id: careerPage.id,
        organizationId: org.id,
        status: "DRAFT",
        heroHeadline: "Join Our Team",
      })
    })

    it("should return career page for org admin", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page`)
        .expect(200)

      expect(response.body.organizationId).toBe(org.id)
    })

    it("should return career page for org member", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page`)
        .expect(200)

      expect(response.body.organizationId).toBe(org.id)
    })

    it("should return career page for org viewer", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page`)
        .expect(200)

      expect(response.body.organizationId).toBe(org.id)
    })

    it("should return 404 when career page not found", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer()).get(`/organizations/${org.id}/career-page`).expect(404)
    })

    it("should return 401 for unauthenticated request", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })

      MockJwtAuthGuard.setUnauthenticated()
      try {
        await request(app.getHttpServer()).get(`/organizations/${org.id}/career-page`).expect(401)
      } finally {
        MockJwtAuthGuard.resetUser()
      }
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer()).get(`/organizations/${org.id}/career-page`).expect(403)
    })

    it("should include perks ordered by order field", async () => {
      const org = await createOrganizationFixture()
      const careerPage = await createCareerPageFixture({ organizationId: org.id })
      await createPerksFixture(careerPage.id, 3)

      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}/career-page`)
        .expect(200)

      expect(response.body.perks).toHaveLength(3)
      expect(response.body.perks[0].order).toBe(0)
      expect(response.body.perks[1].order).toBe(1)
      expect(response.body.perks[2].order).toBe(2)
    })
  })

  describe("POST /organizations/:organizationId/career-page", () => {
    it("should create career page with minimal data as owner", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "Join Our Team",
        })
        .expect(201)

      expect(response.body).toMatchObject({
        organizationId: org.id,
        status: "DRAFT",
        heroHeadline: "Join Our Team",
      })
      expect(response.body.id).toBeDefined()

      // Verify default values
      expect(response.body.heroShowHeadline).toBe(true)
      expect(response.body.heroShowBackground).toBe(true)
      expect(response.body.heroLogoPosition).toBe("top")
      expect(response.body.heroLogoSize).toBe("medium")
      expect(response.body.jobsShowSearch).toBe(true)
    })

    it("should create career page with full data", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "Build the Future",
          heroSubheadline: "With amazing team",
          primaryColor: "#6b21a8",
          secondaryColor: "#84038e",
          aboutTitle: "Our Story",
          aboutContent: "<p>We are a great company</p>",
          socialLinks: {
            twitter: "https://twitter.com/example",
            linkedin: "https://linkedin.com/company/example",
          },
          heroLogoPosition: "center",
          heroLogoSize: "large",
          heroShowHeadline: true,
          heroShowBackground: false,
          jobsShowSearch: false,
        })
        .expect(201)

      expect(response.body).toMatchObject({
        heroHeadline: "Build the Future",
        heroSubheadline: "With amazing team",
        primaryColor: "#6b21a8",
        secondaryColor: "#84038e",
        aboutTitle: "Our Story",
        heroLogoPosition: "center",
        heroLogoSize: "large",
        heroShowBackground: false,
        jobsShowSearch: false,
      })
      expect(response.body.socialLinks).toEqual({
        twitter: "https://twitter.com/example",
        linkedin: "https://linkedin.com/company/example",
      })
    })

    it("should create career page as admin", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "We're Hiring",
        })
        .expect(201)

      expect(response.body.heroHeadline).toBe("We're Hiring")
    })

    it("should return 409 when career page already exists", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "Duplicate",
        })
        .expect(409)
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "Should Fail",
        })
        .expect(403)
    })

    it("should return 403 for viewer when permission denied", async () => {
      const org = await createOrganizationFixture()
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "Should Fail",
        })
        .expect(403)
    })

    it("should return 401 for unauthenticated", async () => {
      const org = await createOrganizationFixture()

      MockJwtAuthGuard.setUnauthenticated()
      try {
        await request(app.getHttpServer())
          .post(`/organizations/${org.id}/career-page`)
          .send({
            heroHeadline: "Should Fail",
          })
          .expect(401)
      } finally {
        MockJwtAuthGuard.resetUser()
      }
    })

    it("should validate primaryColor hex format", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "Test",
          primaryColor: "invalid-color",
        })
        .expect(400)
    })

    it("should validate heroOverlayOpacity range (0-1)", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "Test",
          heroOverlayOpacity: 1.5,
        })
        .expect(400)
    })
  })

  describe("PATCH /organizations/:organizationId/career-page", () => {
    it("should update single field (heroHeadline)", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        heroHeadline: "Original",
        heroSubheadline: "Keep this",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "Updated",
        })
        .expect(200)

      expect(response.body.heroHeadline).toBe("Updated")
      expect(response.body.heroSubheadline).toBe("Keep this")
    })

    it("should update multiple fields at once", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "New Headline",
          heroSubheadline: "New Subheadline",
          primaryColor: "#ff0000",
          aboutTitle: "About Our Company",
        })
        .expect(200)

      expect(response.body.heroHeadline).toBe("New Headline")
      expect(response.body.heroSubheadline).toBe("New Subheadline")
      expect(response.body.primaryColor).toBe("#ff0000")
      expect(response.body.aboutTitle).toBe("About Our Company")
    })

    it("should update sectionsOrder JSON correctly", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const newOrder = ["hero", "jobs", "perks", "about", "social"]
      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({
          sectionsOrder: newOrder,
        })
        .expect(200)

      expect(response.body.sectionsOrder).toEqual(newOrder)
    })

    it("should update socialLinks JSON correctly", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const socialLinks = {
        twitter: "https://twitter.com/test",
        linkedin: "https://linkedin.com/company/test",
        website: "https://example.com",
      }
      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({
          socialLinks,
        })
        .expect(200)

      expect(response.body.socialLinks).toEqual(socialLinks)
    })

    it("should return 404 when career page not found", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "Should Fail",
        })
        .expect(404)
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "Should Fail",
        })
        .expect(403)
    })

    it("should validate color format on update", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({
          primaryColor: "not-a-hex",
        })
        .expect(400)
    })

    it("should allow updating as admin", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}/career-page`)
        .send({
          heroHeadline: "Admin Updated",
        })
        .expect(200)

      expect(response.body.heroHeadline).toBe("Admin Updated")
    })
  })

  describe("POST /organizations/:organizationId/career-page/publish", () => {
    it("should publish draft career page", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        status: CareerPageStatus.DRAFT,
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/publish`)
        .expect(200)

      expect(response.body.status).toBe("PUBLISHED")

      // Verify in database
      const careerPage = await prisma.careerPage.findUnique({
        where: { organizationId: org.id },
      })
      expect(careerPage!.status).toBe("PUBLISHED")
    })

    it("should be idempotent - publishing already published page succeeds", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        status: CareerPageStatus.PUBLISHED,
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/publish`)
        .expect(200)

      expect(response.body.status).toBe("PUBLISHED")
    })

    it("should return 404 when career page not found", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/publish`)
        .expect(404)
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/publish`)
        .expect(403)
    })
  })

  describe("POST /organizations/:organizationId/career-page/unpublish", () => {
    it("should unpublish published career page", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        status: CareerPageStatus.PUBLISHED,
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/unpublish`)
        .expect(200)

      expect(response.body.status).toBe("DRAFT")

      // Verify in database
      const careerPage = await prisma.careerPage.findUnique({
        where: { organizationId: org.id },
      })
      expect(careerPage!.status).toBe("DRAFT")
    })

    it("should be idempotent - unpublishing draft page succeeds", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        status: CareerPageStatus.DRAFT,
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/unpublish`)
        .expect(200)

      expect(response.body.status).toBe("DRAFT")
    })

    it("should return 404 when career page not found", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/unpublish`)
        .expect(404)
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        status: CareerPageStatus.PUBLISHED,
      })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/unpublish`)
        .expect(403)
    })
  })
})
