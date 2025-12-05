import { INestApplication } from "@nestjs/common"
import { OrganizationStatus, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  createAdminUserFixture,
  createOrganizationFixture,
  createSuperadminUserFixture,
  createUserFixture,
} from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  getTestPrismaClient,
  MockJwtAuthGuard,
} from "../../utils"

describe("Admin (e2e)", () => {
  let app: INestApplication
  let prisma: ReturnType<typeof getTestPrismaClient>
  let testCountryId: number

  async function ensureTestCountry(): Promise<number> {
    const country = await prisma.country.upsert({
      where: { id: 99998 },
      update: {},
      create: {
        id: 99998,
        name: "Test Country",
        iso2: "TC",
        iso3: "TST",
      },
    })
    return country.id
  }

  beforeAll(async () => {
    app = await createTestApp()
    prisma = getTestPrismaClient()
    testCountryId = await ensureTestCountry()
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

  describe("GET /admin/stats", () => {
    it("should return platform statistics for superadmin", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      // Create some test data
      await createUserFixture()
      await createUserFixture({ status: UserStatus.ACTIVE })
      await createUserFixture({ status: UserStatus.PENDING })
      const owner = await createUserFixture()
      await createOrganizationFixture({ ownerId: owner.id })

      const response = await request(app.getHttpServer()).get("/admin/stats").expect(200)

      expect(response.body).toHaveProperty("totalOrganizations")
      expect(response.body).toHaveProperty("totalUsers")
      expect(response.body).toHaveProperty("totalActiveUsers")

      expect(typeof response.body.totalOrganizations).toBe("number")
      expect(typeof response.body.totalUsers).toBe("number")
      expect(typeof response.body.totalActiveUsers).toBe("number")

      // We created 5 users (superadmin + 4 fixtures)
      expect(response.body.totalUsers).toBeGreaterThanOrEqual(5)
      // At least 1 organization created
      expect(response.body.totalOrganizations).toBeGreaterThanOrEqual(1)
    })

    it("should require authentication", async () => {
      const realAuthApp = await createTestApp({ mockAuth: false })

      try {
        await request(realAuthApp.getHttpServer()).get("/admin/stats").expect(401)
      } finally {
        await closeTestApp(realAuthApp)
      }
    })

    it("should reject regular USER role", async () => {
      const user = await createUserFixture({ role: UserRole.USER })
      MockJwtAuthGuard.setUser(userToDto(user))

      await request(app.getHttpServer()).get("/admin/stats").expect(403)
    })

    it("should reject ADMIN role", async () => {
      const admin = await createAdminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(admin))

      await request(app.getHttpServer()).get("/admin/stats").expect(403)
    })

    it("should return correct structure with all fields", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      const response = await request(app.getHttpServer()).get("/admin/stats").expect(200)

      expect(response.body).toEqual(
        expect.objectContaining({
          totalOrganizations: expect.any(Number),
          totalUsers: expect.any(Number),
          totalActiveUsers: expect.any(Number),
        })
      )
    })
  })

  describe("GET /admin/organizations", () => {
    it("should return all organizations for superadmin", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      // Create some organizations
      const owner1 = await createUserFixture()
      const owner2 = await createUserFixture()
      await createOrganizationFixture({ ownerId: owner1.id, name: "Org 1" })
      await createOrganizationFixture({ ownerId: owner2.id, name: "Org 2" })

      const response = await request(app.getHttpServer()).get("/admin/organizations").expect(200)

      expect(Array.isArray(response.body)).toBe(true)
      expect(response.body.length).toBeGreaterThanOrEqual(2)
    })

    it("should require authentication", async () => {
      const realAuthApp = await createTestApp({ mockAuth: false })

      try {
        await request(realAuthApp.getHttpServer()).get("/admin/organizations").expect(401)
      } finally {
        await closeTestApp(realAuthApp)
      }
    })

    it("should reject regular USER role", async () => {
      const user = await createUserFixture({ role: UserRole.USER })
      MockJwtAuthGuard.setUser(userToDto(user))

      await request(app.getHttpServer()).get("/admin/organizations").expect(403)
    })

    it("should reject ADMIN role", async () => {
      const admin = await createAdminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(admin))

      await request(app.getHttpServer()).get("/admin/organizations").expect(403)
    })

    it("should return empty array when no organizations exist", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      const response = await request(app.getHttpServer()).get("/admin/organizations").expect(200)

      expect(response.body).toEqual([])
    })

    it("should return organizations with correct structure", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      const owner = await createUserFixture({ name: "Test Owner" })
      const org = await createOrganizationFixture({
        ownerId: owner.id,
        name: "Test Organization",
        slug: "test-org",
      })

      const response = await request(app.getHttpServer()).get("/admin/organizations").expect(200)

      expect(response.body.length).toBeGreaterThanOrEqual(1)

      const foundOrg = response.body.find((o: { id: string }) => o.id === org.id)
      expect(foundOrg).toBeDefined()
      expect(foundOrg).toHaveProperty("id")
      expect(foundOrg).toHaveProperty("name")
      expect(foundOrg).toHaveProperty("slug")
      expect(foundOrg).toHaveProperty("status")
      expect(foundOrg).toHaveProperty("memberCount")
      expect(foundOrg).toHaveProperty("createdAt")
    })
  })

  describe("POST /admin/organizations", () => {
    it("should create organization with new owner for superadmin", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      const response = await request(app.getHttpServer())
        .post("/admin/organizations")
        .send({
          organizationName: "New Company",
          ownerEmail: "newowner@example.com",
          ownerName: "New Owner",
          countryId: testCountryId,
          defaultLocale: "en",
        })
        .expect(201)

      expect(response.body).toHaveProperty("organization")
      expect(response.body).toHaveProperty("owner")

      expect(response.body.organization.name).toBe("New Company")
      expect(response.body.organization.slug).toBe("new-company")
      expect(response.body.organization.status).toBe(OrganizationStatus.ACTIVE)

      expect(response.body.owner.email).toBe("newowner@example.com")
      expect(response.body.owner.name).toBe("New Owner")

      // Verify user was created in database
      const createdUser = await prisma.user.findUnique({
        where: { email: "newowner@example.com" },
      })
      expect(createdUser).toBeDefined()
      expect(createdUser!.status).toBe(UserStatus.ACTIVE)

      // Verify organization membership
      const membership = await prisma.organizationMember.findFirst({
        where: {
          organizationId: response.body.organization.id,
          userId: response.body.owner.id,
        },
      })
      expect(membership).toBeDefined()
      expect(membership!.role).toBe("OWNER")
    })

    it("should create organization with existing user as owner", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      // Create existing user
      const existingUser = await createUserFixture({
        email: "existing@example.com",
        name: "Existing User",
      })

      const response = await request(app.getHttpServer())
        .post("/admin/organizations")
        .send({
          organizationName: "Existing User Org",
          ownerEmail: "existing@example.com",
          countryId: testCountryId,
          defaultLocale: "en",
        })
        .expect(201)

      expect(response.body.owner.id).toBe(existingUser.id)
      expect(response.body.owner.email).toBe("existing@example.com")
    })

    it("should activate inactive user when making them owner", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      // Create inactive user
      const inactiveUser = await createUserFixture({
        email: "inactive@example.com",
        status: UserStatus.PENDING,
      })

      await request(app.getHttpServer())
        .post("/admin/organizations")
        .send({
          organizationName: "Inactive User Org",
          ownerEmail: "inactive@example.com",
          countryId: testCountryId,
          defaultLocale: "en",
        })
        .expect(201)

      // Verify user was activated
      const updatedUser = await prisma.user.findUnique({
        where: { id: inactiveUser.id },
      })
      expect(updatedUser!.status).toBe(UserStatus.ACTIVE)
    })

    it("should generate unique slug from organization name", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      const response = await request(app.getHttpServer())
        .post("/admin/organizations")
        .send({
          organizationName: "My Amazing Company!",
          ownerEmail: "slug-test@example.com",
          countryId: testCountryId,
          defaultLocale: "en",
        })
        .expect(201)

      expect(response.body.organization.slug).toBe("my-amazing-company")
    })

    it("should handle slug collision by adding suffix", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      // Create first organization with the slug
      const owner1 = await createUserFixture()
      await createOrganizationFixture({
        ownerId: owner1.id,
        name: "Test Org",
        slug: "test-org",
      })

      // Create second organization with same name (should get different slug)
      const response = await request(app.getHttpServer())
        .post("/admin/organizations")
        .send({
          organizationName: "Test Org",
          ownerEmail: "slug-collision@example.com",
          countryId: testCountryId,
          defaultLocale: "en",
        })
        .expect(201)

      expect(response.body.organization.slug).not.toBe("test-org")
      expect(response.body.organization.slug).toContain("test-org")
    })

    it("should require authentication", async () => {
      const realAuthApp = await createTestApp({ mockAuth: false })

      try {
        await request(realAuthApp.getHttpServer())
          .post("/admin/organizations")
          .send({
            organizationName: "Test",
            ownerEmail: "test@example.com",
          })
          .expect(401)
      } finally {
        await closeTestApp(realAuthApp)
      }
    })

    it("should reject regular USER role", async () => {
      const user = await createUserFixture({ role: UserRole.USER })
      MockJwtAuthGuard.setUser(userToDto(user))

      await request(app.getHttpServer())
        .post("/admin/organizations")
        .send({
          organizationName: "Test",
          ownerEmail: "test@example.com",
        })
        .expect(403)
    })

    it("should reject ADMIN role", async () => {
      const admin = await createAdminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(admin))

      await request(app.getHttpServer())
        .post("/admin/organizations")
        .send({
          organizationName: "Test",
          ownerEmail: "test@example.com",
        })
        .expect(403)
    })

    it("should reject invalid email format", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      await request(app.getHttpServer())
        .post("/admin/organizations")
        .send({
          organizationName: "Test Org",
          ownerEmail: "invalid-email",
        })
        .expect(400)
    })

    it("should reject missing required fields", async () => {
      const superadmin = await createSuperadminUserFixture()
      MockJwtAuthGuard.setUser(userToDto(superadmin))

      // Missing organizationName
      await request(app.getHttpServer())
        .post("/admin/organizations")
        .send({
          ownerEmail: "test@example.com",
        })
        .expect(400)

      // Missing ownerEmail
      await request(app.getHttpServer())
        .post("/admin/organizations")
        .send({
          organizationName: "Test Org",
        })
        .expect(400)

      // Empty body
      await request(app.getHttpServer()).post("/admin/organizations").send({}).expect(400)
    })
  })
})
