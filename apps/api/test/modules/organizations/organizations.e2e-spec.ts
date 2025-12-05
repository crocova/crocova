import { INestApplication } from "@nestjs/common"
import { OrganizationRole, UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  addOrganizationMemberFixture,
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

describe("Organizations (e2e)", () => {
  let app: INestApplication
  let prisma: ReturnType<typeof getTestPrismaClient>
  let testCountryId: number

  async function ensureTestCountry(): Promise<number> {
    const country = await prisma.country.upsert({
      where: { id: 99997 },
      update: {},
      create: {
        id: 99997,
        name: "Test Country",
        iso2: "TT",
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

  // Helper to convert DB user to UserDto for MockJwtAuthGuard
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

  describe("POST /organizations", () => {
    it("should create a new organization with valid data", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const response = await request(app.getHttpServer())
        .post("/organizations")
        .send({
          name: "My New Organization",
          description: "Test org description",
          countryId: testCountryId,
          defaultLocale: "en",
        })
        .expect(201)

      expect(response.body).toMatchObject({
        name: "My New Organization",
        description: "Test org description",
      })
      expect(response.body.id).toBeDefined()
      expect(response.body.slug).toBeDefined()

      // Verify in database
      const org = await prisma.organization.findUnique({
        where: { id: response.body.id },
        include: { members: true },
      })
      expect(org).not.toBeNull()
      expect(org!.members).toHaveLength(1)
      expect(org!.members[0].userId).toBe(user.id)
      expect(org!.members[0].role).toBe("OWNER")
    })

    it("should create organization with minimum required fields", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const response = await request(app.getHttpServer())
        .post("/organizations")
        .send({
          name: "Minimal Org",
          countryId: testCountryId,
          defaultLocale: "en",
        })
        .expect(201)

      expect(response.body.name).toBe("Minimal Org")
      expect(response.body.description).toBeNull()
    })

    it("should reject name shorter than 2 characters", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const response = await request(app.getHttpServer())
        .post("/organizations")
        .send({
          name: "A",
          countryId: testCountryId,
          defaultLocale: "en",
        })
        .expect(400)

      expect(response.body.message).toBeDefined()
    })

    it("should reject missing name", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      await request(app.getHttpServer())
        .post("/organizations")
        .send({
          description: "Test",
          countryId: testCountryId,
          defaultLocale: "en",
        })
        .expect(400)
    })

    it("should reject invalid website URL", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      await request(app.getHttpServer())
        .post("/organizations")
        .send({
          name: "Test Org",
          website: "not-a-url",
          countryId: testCountryId,
          defaultLocale: "en",
        })
        .expect(400)
    })

    it("should reject invalid billing email", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      await request(app.getHttpServer())
        .post("/organizations")
        .send({
          name: "Test Org",
          billingEmail: "not-an-email",
          countryId: testCountryId,
          defaultLocale: "en",
        })
        .expect(400)
    })

    it("should reject missing countryId", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      await request(app.getHttpServer())
        .post("/organizations")
        .send({
          name: "Test Org",
          defaultLocale: "en",
        })
        .expect(400)
    })

    it("should reject missing defaultLocale", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      await request(app.getHttpServer())
        .post("/organizations")
        .send({
          name: "Test Org",
          countryId: testCountryId,
        })
        .expect(400)
    })
  })

  describe("GET /organizations/my", () => {
    it("should return organizations where user is a member", async () => {
      const user = await createUserFixture()
      const org1 = await createOrganizationFixture({ ownerId: user.id })
      const org2 = await createOrganizationFixture()
      await addOrganizationMemberFixture(org2.id, user.id)

      MockJwtAuthGuard.setUser(userToDto(user))

      const response = await request(app.getHttpServer()).get("/organizations/my").expect(200)

      expect(response.body).toHaveLength(2)
      const orgIds = response.body.map((o: { id: string }) => o.id)
      expect(orgIds).toContain(org1.id)
      expect(orgIds).toContain(org2.id)
    })

    it("should return empty array for user with no organizations", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const response = await request(app.getHttpServer()).get("/organizations/my").expect(200)

      expect(response.body).toEqual([])
    })

    it("should include userRole for each organization", async () => {
      const user = await createUserFixture()
      await createOrganizationFixture({ ownerId: user.id })

      MockJwtAuthGuard.setUser(userToDto(user))

      const response = await request(app.getHttpServer()).get("/organizations/my").expect(200)

      expect(response.body[0].userRole).toBe("OWNER")
    })
  })

  describe("GET /organizations/current", () => {
    it("should return current organization when set", async () => {
      const user = await createUserFixture()
      const org = await createOrganizationFixture({ ownerId: user.id })

      // Update user's current organization
      await prisma.user.update({
        where: { id: user.id },
        data: { currentOrganizationId: org.id },
      })

      MockJwtAuthGuard.setUser(
        userToDto({
          ...user,
          currentOrganizationId: org.id,
        })
      )

      const response = await request(app.getHttpServer()).get("/organizations/current").expect(200)

      expect(response.body).toMatchObject({
        id: org.id,
        name: org.name,
      })
    })

    it("should return null when no current organization", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const response = await request(app.getHttpServer()).get("/organizations/current").expect(200)

      expect(response.body).toEqual({})
    })
  })

  describe("GET /organizations/:id", () => {
    it("should return organization for member", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .get(`/organizations/${org.id}`)
        .expect(200)

      expect(response.body).toMatchObject({
        id: org.id,
        name: org.name,
        slug: org.slug,
      })
    })

    it("should deny access for non-members", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer()).get(`/organizations/${org.id}`).expect(403)
    })

    it("should return 404 for non-existent organization", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      await request(app.getHttpServer()).get("/organizations/non-existent-id").expect(403) // Returns 403 to prevent enumeration
    })
  })

  describe("PATCH /organizations/:id", () => {
    it("should update organization as OWNER", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}`)
        .send({ name: "Updated Name" })
        .expect(200)

      expect(response.body.name).toBe("Updated Name")

      // Verify in database
      const updated = await prisma.organization.findUnique({
        where: { id: org.id },
      })
      expect(updated!.name).toBe("Updated Name")
    })

    it("should update organization as ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      const response = await request(app.getHttpServer())
        .patch(`/organizations/${org.id}`)
        .send({ description: "New description" })
        .expect(200)

      expect(response.body.description).toBe("New description")
    })

    it("should deny update by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}`)
        .send({ name: "Should Fail" })
        .expect(403)
    })

    it("should deny update by non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer())
        .patch(`/organizations/${org.id}`)
        .send({ name: "Should Fail" })
        .expect(403)
    })
  })

  describe("DELETE /organizations/:id", () => {
    it("should delete organization as OWNER", async () => {
      const org = await createOrganizationFixture()
      MockJwtAuthGuard.setUser(userToDto(org.owner))

      await request(app.getHttpServer()).delete(`/organizations/${org.id}`).expect(200)

      // Verify soft deleted
      const deleted = await prisma.organization.findUnique({
        where: { id: org.id },
      })
      expect(deleted!.deletedAt).not.toBeNull()
    })

    it("should deny deletion by ADMIN", async () => {
      const org = await createOrganizationFixture()
      const adminUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, adminUser.id, OrganizationRole.ADMIN)

      MockJwtAuthGuard.setUser(userToDto(adminUser))

      await request(app.getHttpServer()).delete(`/organizations/${org.id}`).expect(403)
    })

    it("should deny deletion by MEMBER", async () => {
      const org = await createOrganizationFixture()
      const memberUser = await createUserFixture()
      await addOrganizationMemberFixture(org.id, memberUser.id, OrganizationRole.MEMBER)

      MockJwtAuthGuard.setUser(userToDto(memberUser))

      await request(app.getHttpServer()).delete(`/organizations/${org.id}`).expect(403)
    })
  })

  describe("POST /organizations/:id/switch", () => {
    it("should switch organization context for member", async () => {
      const user = await createUserFixture()
      const org = await createOrganizationFixture({ ownerId: user.id })

      MockJwtAuthGuard.setUser(userToDto(user))

      const response = await request(app.getHttpServer())
        .post(`/organizations/${org.id}/switch`)
        .expect(201)

      expect(response.body).toMatchObject({
        success: true,
        organizationId: org.id,
      })

      // Verify in database
      const updatedUser = await prisma.user.findUnique({
        where: { id: user.id },
      })
      expect(updatedUser!.currentOrganizationId).toBe(org.id)
    })

    it("should deny switch for non-member", async () => {
      const org = await createOrganizationFixture()
      const nonMember = await createUserFixture()

      MockJwtAuthGuard.setUser(userToDto(nonMember))

      await request(app.getHttpServer()).post(`/organizations/${org.id}/switch`).expect(403)
    })
  })
})
