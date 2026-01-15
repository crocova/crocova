import { INestApplication } from "@nestjs/common"
import { JobPostingStatus, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { CacheKeys } from "../../../src/common/cache/cache-keys"
import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  createJobPostingFixture,
  createOrganizationFixture,
  createPublishedCareerPageFixture,
} from "../../fixtures"
import {
  cleanDatabase,
  clearTestCache,
  closeTestApp,
  createTestApp,
  getCacheEntry,
  getTestPrismaClient,
  MockJwtAuthGuard,
  setCacheEntry,
} from "../../utils"

describe("Public Cache E2E", () => {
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
    await clearTestCache(app)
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

  describe("Career Page Caching", () => {
    describe("GET /public/careers/:orgSlug", () => {
      it("should cache career page response", async () => {
        const org = await createOrganizationFixture()
        await createPublishedCareerPageFixture({
          organizationId: org.id,
          heroHeadline: "Test Headline",
        })

        // First request - should cache
        const response1 = await request(app.getHttpServer())
          .get(`/public/careers/${org.slug}`)
          .expect(200)

        expect(response1.body.heroHeadline).toBe("Test Headline")

        // Verify data is cached
        const cached = await getCacheEntry(app, CacheKeys.careerPage(org.slug))
        expect(cached).toBeDefined()
        expect((cached as { heroHeadline: string }).heroHeadline).toBe("Test Headline")

        // Second request should return same data
        const response2 = await request(app.getHttpServer())
          .get(`/public/careers/${org.slug}`)
          .expect(200)

        expect(response2.body.heroHeadline).toBe("Test Headline")
      })

      it("should serve stale data when DB is changed directly (without API)", async () => {
        const org = await createOrganizationFixture()
        await createPublishedCareerPageFixture({
          organizationId: org.id,
          heroHeadline: "Original",
        })

        // Populate cache
        await request(app.getHttpServer()).get(`/public/careers/${org.slug}`).expect(200)

        // Direct DB update (simulates fixture-based changes)
        await prisma.careerPage.update({
          where: { organizationId: org.id },
          data: { heroHeadline: "Updated via Prisma" },
        })

        // Should still return cached (stale) value
        const response = await request(app.getHttpServer())
          .get(`/public/careers/${org.slug}`)
          .expect(200)

        // This documents expected behavior: direct DB changes don't invalidate cache
        expect(response.body.heroHeadline).toBe("Original")
      })

      it("should return fresh data after cache invalidation via API update", async () => {
        const org = await createOrganizationFixture()
        await createPublishedCareerPageFixture({
          organizationId: org.id,
          heroHeadline: "Original",
        })

        // Populate cache
        await request(app.getHttpServer()).get(`/public/careers/${org.slug}`).expect(200)

        // Update via API (triggers cache invalidation event)
        MockJwtAuthGuard.setUser(userToDto(org.owner))
        await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/career-page`)
          .send({ heroHeadline: "Updated via API" })
          .expect(200)

        // Should return fresh data
        MockJwtAuthGuard.resetUser()
        const response = await request(app.getHttpServer())
          .get(`/public/careers/${org.slug}`)
          .expect(200)

        expect(response.body.heroHeadline).toBe("Updated via API")
      })

      it("should not cache 404 responses", async () => {
        await request(app.getHttpServer()).get("/public/careers/non-existent-org").expect(404)

        // Should NOT be cached
        const cached = await getCacheEntry(app, CacheKeys.careerPage("non-existent-org"))
        expect(cached).toBeUndefined()
      })
    })
  })

  describe("Jobs List Caching", () => {
    describe("GET /public/careers/:orgSlug/jobs", () => {
      it("should cache jobs list response", async () => {
        const org = await createOrganizationFixture()
        await createPublishedCareerPageFixture({ organizationId: org.id })
        await createJobPostingFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          title: "Engineer",
          status: JobPostingStatus.PUBLISHED,
        })

        // First request
        const response1 = await request(app.getHttpServer())
          .get(`/public/careers/${org.slug}/jobs`)
          .expect(200)

        expect(response1.body).toHaveLength(1)
        expect(response1.body[0].title).toBe("Engineer")

        // Verify cached
        const cached = await getCacheEntry(app, CacheKeys.jobsList(org.slug))
        expect(cached).toBeDefined()
      })

      it("should invalidate jobs list when job status changes to PUBLISHED", async () => {
        const org = await createOrganizationFixture()
        await createPublishedCareerPageFixture({ organizationId: org.id })
        const draftJob = await createJobPostingFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          title: "New Role",
          status: JobPostingStatus.DRAFT,
        })

        // Initial request (no published jobs)
        const initial = await request(app.getHttpServer())
          .get(`/public/careers/${org.slug}/jobs`)
          .expect(200)

        expect(initial.body).toHaveLength(0)

        // Publish job via API
        MockJwtAuthGuard.setUser(userToDto(org.owner))
        await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-postings/${draftJob.id}`)
          .send({ status: "PUBLISHED" })
          .expect(200)

        // Should now show the job
        MockJwtAuthGuard.resetUser()
        const updated = await request(app.getHttpServer())
          .get(`/public/careers/${org.slug}/jobs`)
          .expect(200)

        expect(updated.body).toHaveLength(1)
        expect(updated.body[0].title).toBe("New Role")
      })
    })
  })

  describe("Job Posting Caching", () => {
    describe("GET /public/job-postings/:id", () => {
      it("should cache individual job posting", async () => {
        const org = await createOrganizationFixture()
        const job = await createJobPostingFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          title: "Developer",
          status: JobPostingStatus.PUBLISHED,
        })

        await request(app.getHttpServer()).get(`/public/job-postings/${job.id}`).expect(200)

        const cached = await getCacheEntry(app, CacheKeys.jobPosting(job.id))
        expect(cached).toBeDefined()
        expect((cached as { title: string }).title).toBe("Developer")
      })

      it("should invalidate when job is updated via API", async () => {
        const org = await createOrganizationFixture()
        const job = await createJobPostingFixture({
          organizationId: org.id,
          createdById: org.ownerId,
          title: "Original Title",
          status: JobPostingStatus.PUBLISHED,
        })

        // Populate cache
        await request(app.getHttpServer()).get(`/public/job-postings/${job.id}`).expect(200)

        // Update via API
        MockJwtAuthGuard.setUser(userToDto(org.owner))
        await request(app.getHttpServer())
          .patch(`/organizations/${org.id}/job-postings/${job.id}`)
          .send({ title: "Updated Title" })
          .expect(200)

        // Should return updated title
        MockJwtAuthGuard.resetUser()
        const response = await request(app.getHttpServer())
          .get(`/public/job-postings/${job.id}`)
          .expect(200)

        expect(response.body.title).toBe("Updated Title")
      })
    })
  })

  describe("Cache Isolation", () => {
    it("should not affect other org caches when one is invalidated", async () => {
      const org1 = await createOrganizationFixture()
      const org2 = await createOrganizationFixture()

      await createPublishedCareerPageFixture({
        organizationId: org1.id,
        heroHeadline: "Org1 Career",
      })
      await createPublishedCareerPageFixture({
        organizationId: org2.id,
        heroHeadline: "Org2 Career",
      })

      // Populate both caches
      await request(app.getHttpServer()).get(`/public/careers/${org1.slug}`).expect(200)
      await request(app.getHttpServer()).get(`/public/careers/${org2.slug}`).expect(200)

      // Update org1 career page
      MockJwtAuthGuard.setUser(userToDto(org1.owner))
      await request(app.getHttpServer())
        .patch(`/organizations/${org1.id}/career-page`)
        .send({ heroHeadline: "Org1 Updated" })
        .expect(200)

      // Org2 should still have cached data
      const org2Cached = await getCacheEntry(app, CacheKeys.careerPage(org2.slug))
      expect(org2Cached).toBeDefined()
      expect((org2Cached as { heroHeadline: string }).heroHeadline).toBe("Org2 Career")
    })
  })

  describe("Pre-populated Cache", () => {
    it("should return pre-populated cache data", async () => {
      const org = await createOrganizationFixture()
      await createPublishedCareerPageFixture({ organizationId: org.id })

      // Pre-populate cache directly
      const mockData = {
        heroHeadline: "Pre-populated",
        organizationName: org.name,
        organizationSlug: org.slug,
      }
      await setCacheEntry(app, CacheKeys.careerPage(org.slug), mockData)

      // Request should return pre-populated data
      const response = await request(app.getHttpServer())
        .get(`/public/careers/${org.slug}`)
        .expect(200)

      expect(response.body.heroHeadline).toBe("Pre-populated")
    })
  })
})
