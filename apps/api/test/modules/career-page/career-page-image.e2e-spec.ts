import { INestApplication } from "@nestjs/common"
import { OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
  createCareerPageFixture,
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

describe("Career Page Image (e2e)", () => {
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

  // Create a minimal valid PNG (1x1 pixel)
  function createMinimalPng(): Buffer {
    return Buffer.from([
      0x89,
      0x50,
      0x4e,
      0x47,
      0x0d,
      0x0a,
      0x1a,
      0x0a, // PNG signature
      0x00,
      0x00,
      0x00,
      0x0d,
      0x49,
      0x48,
      0x44,
      0x52, // IHDR chunk header
      0x00,
      0x00,
      0x00,
      0x01,
      0x00,
      0x00,
      0x00,
      0x01, // 1x1 dimensions
      0x08,
      0x02,
      0x00,
      0x00,
      0x00,
      0x90,
      0x77,
      0x53, // Color type, etc
      0xde,
      0x00,
      0x00,
      0x00,
      0x0c,
      0x49,
      0x44,
      0x41, // IDAT chunk header
      0x54,
      0x08,
      0xd7,
      0x63,
      0xf8,
      0x00,
      0x00,
      0x00, // Compressed data
      0x01,
      0x00,
      0x01,
      0x00,
      0x05,
      0xfe,
      0xa4,
      0xd6, // Checksum
      0x00,
      0x00,
      0x00,
      0x00,
      0x49,
      0x45,
      0x4e,
      0x44, // IEND chunk
      0xae,
      0x42,
      0x60,
      0x82, // IEND checksum
    ])
  }

  // Create a minimal valid JPEG
  function createMinimalJpeg(): Buffer {
    // Minimal valid JPEG - just the required markers
    return Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00,
      0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43, 0x00, 0x08, 0x06, 0x06, 0x07, 0x06,
      0x05, 0x08, 0x07, 0x07, 0x07, 0x09, 0x09, 0x08, 0x0a, 0x0c, 0x14, 0x0d, 0x0c, 0x0b, 0x0b,
      0x0c, 0x19, 0x12, 0x13, 0x0f, 0x14, 0x1d, 0x1a, 0x1f, 0x1e, 0x1d, 0x1a, 0x1c, 0x1c, 0x20,
      0x24, 0x2e, 0x27, 0x20, 0x22, 0x2c, 0x23, 0x1c, 0x1c, 0x28, 0x37, 0x29, 0x2c, 0x30, 0x31,
      0x34, 0x34, 0x34, 0x1f, 0x27, 0x39, 0x3d, 0x38, 0x32, 0x3c, 0x2e, 0x33, 0x34, 0x32, 0xff,
      0xc0, 0x00, 0x0b, 0x08, 0x00, 0x01, 0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xff, 0xc4, 0x00,
      0x1f, 0x00, 0x00, 0x01, 0x05, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0x0b,
      0xff, 0xc4, 0x00, 0xb5, 0x10, 0x00, 0x02, 0x01, 0x03, 0x03, 0x02, 0x04, 0x03, 0x05, 0x05,
      0x04, 0x04, 0x00, 0x00, 0x01, 0x7d, 0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12, 0x21,
      0x31, 0x41, 0x06, 0x13, 0x51, 0x61, 0x07, 0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xa1, 0x08,
      0x23, 0x42, 0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0, 0x24, 0x33, 0x62, 0x72, 0x82, 0x09, 0x0a,
      0x16, 0x17, 0x18, 0x19, 0x1a, 0x25, 0x26, 0x27, 0x28, 0x29, 0x2a, 0x34, 0x35, 0x36, 0x37,
      0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4a, 0x53, 0x54, 0x55, 0x56,
      0x57, 0x58, 0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x73, 0x74, 0x75,
      0x76, 0x77, 0x78, 0x79, 0x7a, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x92, 0x93,
      0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9,
      0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5, 0xc6,
      0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1, 0xe2,
      0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf1, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7,
      0xf8, 0xf9, 0xfa, 0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, 0xfb, 0xd5,
      0xff, 0xd9,
    ])
  }

  // Note: Tests require MinIO to be running locally (docker-compose up minio)

  describe("POST /organizations/:organizationId/career-page/hero-image", () => {
    it("should upload valid PNG image", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/hero-image`)
        .attach("file", createMinimalPng(), "test.png")
        .expect(200)

      expect(response.body).toHaveProperty("url")
      expect(typeof response.body.url).toBe("string")

      // Verify in database
      const careerPage = await prisma.careerPage.findUnique({
        where: { organizationId: org.id },
      })
      expect(careerPage!.heroImageUrl).toBe(response.body.url)
    })

    it("should upload valid JPEG image", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/hero-image`)
        .attach("file", createMinimalJpeg(), "test.jpg")
        .expect(200)

      expect(response.body).toHaveProperty("url")
    })

    it("should return 400 for file too large (>5MB)", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create a buffer larger than 5MB
      const largeBuffer = Buffer.alloc(6 * 1024 * 1024, 0)
      // Add PNG header to make it look like an image
      const pngHeader = createMinimalPng()
      pngHeader.copy(largeBuffer, 0)

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/hero-image`)
        .attach("file", largeBuffer, "large.png")
        .expect(400)
    })

    it("should return 400 for invalid MIME type (PDF)", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      // Create a minimal PDF
      const pdfBuffer = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF")

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/hero-image`)
        .attach("file", pdfBuffer, "document.pdf")
        .expect(400)
    })

    it("should return 404 when career page not found", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/hero-image`)
        .attach("file", createMinimalPng(), "test.png")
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
        .post(`/organizations/${org.id}/career-page/hero-image`)
        .attach("file", createMinimalPng(), "test.png")
        .expect(403)
    })

    it("should return 403 for viewer when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({ organizationId: org.id })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/hero-image`)
        .attach("file", createMinimalPng(), "test.png")
        .expect(403)
    })

    it("should replace existing image correctly", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        heroImageUrl: "https://old-image.com/old.png",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/career-page/hero-image`)
        .attach("file", createMinimalPng(), "new.png")
        .expect(200)

      expect(response.body.url).not.toBe("https://old-image.com/old.png")

      // Verify database was updated
      const careerPage = await prisma.careerPage.findUnique({
        where: { organizationId: org.id },
      })
      expect(careerPage!.heroImageUrl).toBe(response.body.url)
    })
  })

  describe("DELETE /organizations/:organizationId/career-page/hero-image", () => {
    it("should delete existing hero image", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        heroImageUrl: "https://example.com/hero.png",
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/career-page/hero-image`)
        .expect(200)

      // Verify database - heroImageUrl should be cleared
      const careerPage = await prisma.careerPage.findUnique({
        where: { organizationId: org.id },
      })
      expect(careerPage!.heroImageUrl).toBeNull()
    })

    it("should return 200 when no image exists (idempotent)", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        heroImageUrl: null,
      })
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/career-page/hero-image`)
        .expect(200)
    })

    it("should return 404 when career page not found", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/career-page/hero-image`)
        .expect(404)
    })

    it("should return 403 when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        heroImageUrl: "https://example.com/hero.png",
      })
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/career-page/hero-image`)
        .expect(403)
    })

    it("should return 403 for viewer when permission denied", async () => {
      const org = await createOrganizationFixture()
      await createCareerPageFixture({
        organizationId: org.id,
        heroImageUrl: "https://example.com/hero.png",
      })
      const viewerUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, viewerUser.id, OrganizationRole.VIEWER)

      MockJwtAuthGuard.setUser(userToDto(viewerUser))
      MockPermissionsGuard.denyAll()

      await request(app.getHttpServer())
        .delete(`/organizations/${org.id}/career-page/hero-image`)
        .expect(403)
    })
  })
})
