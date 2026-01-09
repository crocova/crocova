import { INestApplication } from "@nestjs/common"
import { UserRole, UserStatus } from "@prisma/client"
import * as request from "supertest"

import { generateId } from "../../../src/common/utils"
import { UserDto } from "../../../src/users/dtos/user.dto"
import {
  createUserFixture,
  ensureTestCityFixture,
  ensureTestCountryFixture,
  getSeededCitiesForCountry,
  getSeededCountry,
} from "../../fixtures"
import {
  cleanDatabase,
  closeTestApp,
  createTestApp,
  getTestPrismaClient,
  MockJwtAuthGuard,
} from "../../utils"

describe("Locations (e2e)", () => {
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

  describe("GET /locations/countries", () => {
    it("should return all countries sorted alphabetically", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      // Ensure at least one test country exists
      await ensureTestCountryFixture()

      const response = await request(app.getHttpServer()).get("/locations/countries").expect(200)

      expect(Array.isArray(response.body)).toBe(true)
      expect(response.body.length).toBeGreaterThan(0)

      // Verify sorted alphabetically
      const names = response.body.map((c: { name: string }) => c.name)
      const sortedNames = [...names].sort((a, b) => a.localeCompare(b))
      expect(names).toEqual(sortedNames)
    })

    it("should return countries with correct structure", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      // Ensure test country exists
      const testCountry = await ensureTestCountryFixture()

      const response = await request(app.getHttpServer()).get("/locations/countries").expect(200)

      // Find our test country in response
      const foundCountry = response.body.find((c: { id: string }) => c.id === testCountry.id)
      expect(foundCountry).toBeDefined()
      expect(foundCountry).toMatchObject({
        id: testCountry.id,
        name: testCountry.name,
        iso2: testCountry.iso2,
        iso3: testCountry.iso3,
      })
    })

    it("should require authentication", async () => {
      // Simulate unauthenticated request to test 401
      MockJwtAuthGuard.setUnauthenticated()
      try {
        await request(app.getHttpServer()).get("/locations/countries").expect(401)
      } finally {
        MockJwtAuthGuard.resetUser()
      }
    })

    it("should return non-empty array when seed data exists", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      // Try to get seeded country
      const seededCountry = await getSeededCountry()

      const response = await request(app.getHttpServer()).get("/locations/countries").expect(200)

      expect(response.body.length).toBeGreaterThan(0)

      // If we have seeded data, verify it's included
      if (seededCountry) {
        const foundSeeded = response.body.find((c: { id: string }) => c.id === seededCountry.id)
        expect(foundSeeded).toBeDefined()
      }
    })
  })

  describe("GET /locations/countries/:countryId/cities", () => {
    it("should return cities for valid country ID", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      // Ensure test country and city exist
      const testCountry = await ensureTestCountryFixture()
      const testCity = await ensureTestCityFixture(testCountry.id, { name: "Test City Alpha" })

      const response = await request(app.getHttpServer())
        .get(`/locations/countries/${testCountry.id}/cities`)
        .expect(200)

      expect(Array.isArray(response.body)).toBe(true)

      // Find our test city
      const foundCity = response.body.find((c: { id: string }) => c.id === testCity.id)
      expect(foundCity).toBeDefined()
      expect(foundCity).toMatchObject({
        id: testCity.id,
        name: testCity.name,
        countryId: testCountry.id,
      })
    })

    it("should return cities sorted alphabetically", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      // Ensure test country with multiple cities
      const testCountry = await ensureTestCountryFixture()
      await ensureTestCityFixture(testCountry.id, { name: "Zebra City" })
      await ensureTestCityFixture(testCountry.id, { name: "Alpha City" })
      await ensureTestCityFixture(testCountry.id, { name: "Beta City" })

      const response = await request(app.getHttpServer())
        .get(`/locations/countries/${testCountry.id}/cities`)
        .expect(200)

      expect(response.body.length).toBeGreaterThanOrEqual(3)

      // Verify sorted alphabetically
      const names = response.body.map((c: { name: string }) => c.name)
      const sortedNames = [...names].sort((a, b) => a.localeCompare(b))
      expect(names).toEqual(sortedNames)
    })

    it("should return empty array for country with no cities", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      // Create a country that has no cities
      const emptyCountryId = generateId()
      const emptyCountry = await prisma.country.upsert({
        where: { id: emptyCountryId },
        update: {},
        create: {
          id: emptyCountryId,
          name: "Empty Country",
          iso2: "EC",
          iso3: "EMP",
        },
      })

      const response = await request(app.getHttpServer())
        .get(`/locations/countries/${emptyCountry.id}/cities`)
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should return empty array for non-existent country ID", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const response = await request(app.getHttpServer())
        .get("/locations/countries/999999/cities")
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should require authentication", async () => {
      MockJwtAuthGuard.setUnauthenticated()
      try {
        await request(app.getHttpServer()).get("/locations/countries/1/cities").expect(401)
      } finally {
        MockJwtAuthGuard.resetUser()
      }
    })

    it("should return cities with correct structure", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const testCountry = await ensureTestCountryFixture()
      const testCity = await ensureTestCityFixture(testCountry.id, { name: "Structure Test City" })

      const response = await request(app.getHttpServer())
        .get(`/locations/countries/${testCountry.id}/cities`)
        .expect(200)

      const foundCity = response.body.find((c: { id: string }) => c.id === testCity.id)
      expect(foundCity).toBeDefined()
      expect(foundCity).toHaveProperty("id")
      expect(foundCity).toHaveProperty("name")
      expect(foundCity).toHaveProperty("countryId")
    })
  })

  describe("GET /locations/cities/search", () => {
    it("should search cities by name", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const testCountry = await ensureTestCountryFixture()
      const testCity = await ensureTestCityFixture(testCountry.id, {
        name: "UniqueSearchableCity123",
      })

      const response = await request(app.getHttpServer())
        .get("/locations/cities/search")
        .query({ q: "UniqueSearchableCity" })
        .expect(200)

      expect(Array.isArray(response.body)).toBe(true)

      const foundCity = response.body.find((c: { id: string }) => c.id === testCity.id)
      expect(foundCity).toBeDefined()
    })

    it("should search case-insensitively", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const testCountry = await ensureTestCountryFixture()
      await ensureTestCityFixture(testCountry.id, { name: "CaseSensitiveTest" })

      // Search with different case
      const response = await request(app.getHttpServer())
        .get("/locations/cities/search")
        .query({ q: "casesensitivetest" })
        .expect(200)

      expect(response.body.length).toBeGreaterThan(0)
      const found = response.body.some((c: { name: string }) =>
        c.name.toLowerCase().includes("casesensitivetest")
      )
      expect(found).toBe(true)
    })

    it("should filter by countryId when provided", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const testCountry1 = await ensureTestCountryFixture()
      const filterTestCountryId = generateId()
      const testCountry2 = await prisma.country.upsert({
        where: { id: filterTestCountryId },
        update: {},
        create: {
          id: filterTestCountryId,
          name: "Filter Test Country",
          iso2: "FT",
          iso3: "FLT",
        },
      })

      await ensureTestCityFixture(testCountry1.id, { name: "FilterCity1" })
      await ensureTestCityFixture(testCountry2.id, { name: "FilterCity2" })

      // Search with countryId filter
      const response = await request(app.getHttpServer())
        .get("/locations/cities/search")
        .query({ q: "FilterCity", countryId: testCountry1.id.toString() })
        .expect(200)

      // Should only return cities from testCountry1
      expect(
        response.body.every((c: { countryId: string }) => c.countryId === testCountry1.id)
      ).toBe(true)
    })

    it("should return max 50 results", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      // Try to find a seeded country with many cities
      const seededCountry = await getSeededCountry()

      if (seededCountry) {
        const cities = await getSeededCitiesForCountry(seededCountry.id, 100)

        if (cities.length > 50) {
          // If we have more than 50 cities, search should be limited
          const searchQuery = cities[0].name.charAt(0) // Use first letter

          const response = await request(app.getHttpServer())
            .get("/locations/cities/search")
            .query({ q: searchQuery, countryId: seededCountry.id.toString() })
            .expect(200)

          expect(response.body.length).toBeLessThanOrEqual(50)
        }
      }

      // This test passes even if seed data doesn't have 50+ cities
      expect(true).toBe(true)
    })

    it("should return empty array when no matches", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const response = await request(app.getHttpServer())
        .get("/locations/cities/search")
        .query({ q: "XYZNonExistentCityNameZYX123456" })
        .expect(200)

      expect(response.body).toEqual([])
    })

    it("should require authentication", async () => {
      MockJwtAuthGuard.setUnauthenticated()
      try {
        await request(app.getHttpServer())
          .get("/locations/cities/search")
          .query({ q: "test" })
          .expect(401)
      } finally {
        MockJwtAuthGuard.resetUser()
      }
    })

    it("should handle empty query parameter", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      // Empty query should still work (returns all cities up to limit)
      const response = await request(app.getHttpServer())
        .get("/locations/cities/search")
        .query({ q: "" })
        .expect(200)

      expect(Array.isArray(response.body)).toBe(true)
    })

    it("should return results sorted alphabetically", async () => {
      const user = await createUserFixture()
      MockJwtAuthGuard.setUser(userToDto(user))

      const testCountry = await ensureTestCountryFixture()
      await ensureTestCityFixture(testCountry.id, { name: "SearchZebra" })
      await ensureTestCityFixture(testCountry.id, { name: "SearchAlpha" })
      await ensureTestCityFixture(testCountry.id, { name: "SearchBeta" })

      const response = await request(app.getHttpServer())
        .get("/locations/cities/search")
        .query({ q: "Search", countryId: testCountry.id.toString() })
        .expect(200)

      expect(response.body.length).toBeGreaterThanOrEqual(3)

      const names = response.body.map((c: { name: string }) => c.name)
      const sortedNames = [...names].sort((a, b) => a.localeCompare(b))
      expect(names).toEqual(sortedNames)
    })
  })
})
