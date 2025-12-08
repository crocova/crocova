import { generateId } from "../../src/common/utils"
import { getTestPrismaClient } from "../utils/test-prisma"

// Test data constants
const TEST_COUNTRY = {
  id: "01900000-0000-7000-8000-000000000001",
  name: "Test Country",
  iso3: "TST",
  iso2: "TS",
}

const TEST_COUNTRY_2 = {
  id: "01900000-0000-7000-8000-000000000002",
  name: "Test Country 2",
  iso3: "TS2",
  iso2: "T2",
}

const TEST_STATE_ID = "01900000-0000-7000-8000-000000000010"

/**
 * Ensure test country exists in database
 * Countries are reference data and not cleaned between tests
 * Uses upsert to handle race conditions when tests run in parallel
 */
export async function ensureTestCountryFixture(): Promise<{
  id: string
  name: string
  iso3: string
  iso2: string
}> {
  const prisma = getTestPrismaClient()

  const country = await prisma.country.upsert({
    where: { iso3: TEST_COUNTRY.iso3 },
    update: {},
    create: TEST_COUNTRY,
  })

  return country
}

/**
 * Ensure second test country exists in database
 * Countries are reference data and not cleaned between tests
 * Uses upsert to handle race conditions when tests run in parallel
 */
export async function ensureTestCountry2Fixture(): Promise<{
  id: string
  name: string
  iso3: string
  iso2: string
}> {
  const prisma = getTestPrismaClient()

  const country = await prisma.country.upsert({
    where: { iso3: TEST_COUNTRY_2.iso3 },
    update: {},
    create: TEST_COUNTRY_2,
  })

  return country
}

/**
 * Ensure a test state exists for a country
 * States are reference data and not cleaned between tests
 */
export async function ensureTestStateFixture(
  countryId: string,
  options: { id?: string; name?: string } = {}
): Promise<{ id: string; name: string; countryId: string }> {
  const prisma = getTestPrismaClient()
  const stateId = options.id ?? TEST_STATE_ID
  const stateName = options.name ?? "Test State"

  const existing = await prisma.state.findUnique({
    where: { id: stateId },
  })

  if (existing) {
    return {
      id: existing.id,
      name: existing.name,
      countryId: existing.countryId,
    }
  }

  const state = await prisma.state.create({
    data: {
      id: stateId,
      name: stateName,
      countryId,
    },
  })

  return {
    id: state.id,
    name: state.name,
    countryId: state.countryId,
  }
}

/**
 * Ensure a test city exists for a country
 * Cities are reference data and not cleaned between tests
 */
export async function ensureTestCityFixture(
  countryId: string,
  options: { name?: string; stateId?: string } = {}
): Promise<{ id: string; name: string; countryId: string; stateId: string }> {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = Date.now()
  const cityId = generateId()
  const cityName = options.name ?? `Test City ${uniqueSuffix}`

  // Check if city with this name already exists for this country
  const existing = await prisma.city.findFirst({
    where: {
      name: cityName,
      countryId,
    },
  })

  if (existing) {
    return {
      id: existing.id,
      name: existing.name,
      countryId: existing.countryId,
      stateId: existing.stateId,
    }
  }

  // Ensure test state exists for this country
  let stateId = options.stateId
  if (!stateId) {
    const testState = await ensureTestStateFixture(countryId)
    stateId = testState.id
  }

  // Create new city
  const city = await prisma.city.create({
    data: {
      id: cityId,
      name: cityName,
      countryId,
      stateId,
    },
  })

  return {
    id: city.id,
    name: city.name,
    countryId: city.countryId,
    stateId: city.stateId,
  }
}

/**
 * Create multiple test cities for a country
 */
export async function ensureTestCitiesFixture(
  countryId: string,
  count: number
): Promise<{ id: string; name: string; countryId: string }[]> {
  const cities = await Promise.all(
    Array.from({ length: count }).map((_, index) =>
      ensureTestCityFixture(countryId, { name: `Test City ${index + 1} ${Date.now()}` })
    )
  )
  return cities
}

/**
 * Get a country from seed data (USA - ID 233)
 * The seed data contains comprehensive location information
 */
export async function getSeededCountry(): Promise<{
  id: string
  name: string
  iso2: string
  iso3: string
} | null> {
  const prisma = getTestPrismaClient()

  // Try to get USA (commonly seeded country)
  const usa = await prisma.country.findFirst({
    where: { iso2: "US" },
  })

  if (usa) {
    return {
      id: usa.id,
      name: usa.name,
      iso2: usa.iso2,
      iso3: usa.iso3,
    }
  }

  // Fallback to any country
  const anyCountry = await prisma.country.findFirst()

  if (anyCountry) {
    return {
      id: anyCountry.id,
      name: anyCountry.name,
      iso2: anyCountry.iso2,
      iso3: anyCountry.iso3,
    }
  }

  return null
}

/**
 * Get a city from seed data for a specific country
 */
export async function getSeededCityForCountry(
  countryId: string
): Promise<{ id: string; name: string; countryId: string } | null> {
  const prisma = getTestPrismaClient()

  const city = await prisma.city.findFirst({
    where: { countryId },
    orderBy: { name: "asc" },
  })

  if (city) {
    return {
      id: city.id,
      name: city.name,
      countryId: city.countryId,
    }
  }

  return null
}

/**
 * Get multiple cities from seed data for a specific country
 */
export async function getSeededCitiesForCountry(
  countryId: string,
  limit: number = 10
): Promise<{ id: string; name: string; countryId: string }[]> {
  const prisma = getTestPrismaClient()

  const cities = await prisma.city.findMany({
    where: { countryId },
    orderBy: { name: "asc" },
    take: limit,
  })

  return cities.map((city) => ({
    id: city.id,
    name: city.name,
    countryId: city.countryId,
  }))
}

/**
 * Search for cities by name pattern (for test verification)
 */
export async function searchCitiesByName(
  query: string,
  countryId?: string
): Promise<{ id: string; name: string; countryId: string }[]> {
  const prisma = getTestPrismaClient()

  const where: { name: { contains: string; mode: "insensitive" }; countryId?: string } = {
    name: { contains: query, mode: "insensitive" },
  }

  if (countryId) {
    where.countryId = countryId
  }

  const cities = await prisma.city.findMany({
    where,
    orderBy: { name: "asc" },
    take: 50,
  })

  return cities.map((city) => ({
    id: city.id,
    name: city.name,
    countryId: city.countryId,
  }))
}
