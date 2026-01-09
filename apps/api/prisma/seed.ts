import * as fs from "fs"
import * as path from "path"

import { PrismaClient } from "@prisma/client"
import { uuidv7 } from "uuidv7"

import { seedTimezones } from "./seed-data/timezones"

const prisma = new PrismaClient()

// Mappings from old integer IDs to new UUID v7 IDs
const countryIdMap = new Map<number, string>()
const stateIdMap = new Map<number, string>()

interface ParsedCountry {
  oldId: number
  name: string
  iso3: string
  iso2: string
}

interface ParsedState {
  oldId: number
  name: string
  oldCountryId: number
}

interface ParsedCity {
  oldId: number
  name: string
  oldStateId: number
  oldCountryId: number
}

// Unescape SQL-escaped apostrophes ('' -> ')
function unescapeSql(str: string): string {
  return str.replace(/''/g, "'")
}

function parseCountryInsert(line: string): ParsedCountry | null {
  // Match: (id, 'name', 'iso3', 'iso2', NOW(), NOW()) - handles escaped apostrophes
  const match = line.match(/\((\d+),\s*'((?:[^']|'')*)',\s*'((?:[^']|'')*)',\s*'((?:[^']|'')*)',/)
  if (match) {
    return {
      oldId: parseInt(match[1], 10),
      name: unescapeSql(match[2]),
      iso3: unescapeSql(match[3]),
      iso2: unescapeSql(match[4]),
    }
  }
  return null
}

function parseStateInsert(line: string): ParsedState | null {
  // Match: (id, 'name', country_id, NOW(), NOW()) - handles escaped apostrophes
  const match = line.match(/\((\d+),\s*'((?:[^']|'')*)',\s*(\d+),/)
  if (match) {
    return {
      oldId: parseInt(match[1], 10),
      name: unescapeSql(match[2]),
      oldCountryId: parseInt(match[3], 10),
    }
  }
  return null
}

function parseCityInsert(line: string): ParsedCity | null {
  // Match: (id, 'name', state_id, country_id, NOW(), NOW()) - handles escaped apostrophes
  const match = line.match(/\((\d+),\s*'((?:[^']|'')*)',\s*(\d+),\s*(\d+),/)
  if (match) {
    return {
      oldId: parseInt(match[1], 10),
      name: unescapeSql(match[2]),
      oldStateId: parseInt(match[3], 10),
      oldCountryId: parseInt(match[4], 10),
    }
  }
  return null
}

async function main() {
  const sqlPath = path.join(__dirname, "seed-data/places.sql")
  const sql = fs.readFileSync(sqlPath, "utf-8")
  const lines = sql.split("\n")

  console.log("Parsing places data...")

  const countries: ParsedCountry[] = []
  const states: ParsedState[] = []
  const cities: ParsedCity[] = []

  let currentSection: "countries" | "states" | "cities" | null = null

  for (const line of lines) {
    const trimmed = line.trim()

    // Detect section changes
    if (trimmed.startsWith("INSERT INTO countries")) {
      currentSection = "countries"
      continue
    } else if (trimmed.startsWith("INSERT INTO states")) {
      currentSection = "states"
      continue
    } else if (trimmed.startsWith("INSERT INTO cities")) {
      currentSection = "cities"
      continue
    } else if (trimmed.startsWith("TRUNCATE") || trimmed.startsWith("--")) {
      continue
    }

    // Parse data lines
    if (currentSection === "countries") {
      const country = parseCountryInsert(trimmed)
      if (country) countries.push(country)
    } else if (currentSection === "states") {
      const state = parseStateInsert(trimmed)
      if (state) states.push(state)
    } else if (currentSection === "cities") {
      const city = parseCityInsert(trimmed)
      if (city) cities.push(city)
    }
  }

  console.log(
    `Parsed: ${countries.length} countries, ${states.length} states, ${cities.length} cities`
  )

  // Clear existing data
  console.log("Clearing existing data...")
  await prisma.city.deleteMany()
  await prisma.state.deleteMany()
  await prisma.country.deleteMany()

  // Generate UUID v7 IDs for countries and create mapping
  console.log("Seeding countries...")
  const countryData = countries.map((country) => {
    const newId = uuidv7()
    countryIdMap.set(country.oldId, newId)
    return {
      id: newId,
      name: country.name,
      iso3: country.iso3,
      iso2: country.iso2,
    }
  })
  await prisma.country.createMany({ data: countryData })
  console.log(`Created ${countryData.length} countries`)

  // Generate UUID v7 IDs for states and create mapping
  console.log("Seeding states...")
  const stateData: { id: string; name: string; countryId: string }[] = []
  for (const state of states) {
    const newId = uuidv7()
    stateIdMap.set(state.oldId, newId)

    const countryId = countryIdMap.get(state.oldCountryId)
    if (!countryId) {
      console.warn(
        `Warning: State "${state.name}" references unknown country ID ${state.oldCountryId}`
      )
      continue
    }

    stateData.push({ id: newId, name: state.name, countryId })
  }

  // Batch insert states
  const stateBatchSize = 1000
  for (let i = 0; i < stateData.length; i += stateBatchSize) {
    const batch = stateData.slice(i, i + stateBatchSize)
    await prisma.state.createMany({ data: batch })
    process.stdout.write(".")
  }
  console.log(`\nCreated ${stateData.length} states`)

  // Seed cities with new IDs
  console.log("Seeding cities...")
  let cityCount = 0
  const batchSize = 1000
  const cityBatch: Array<{
    id: string
    name: string
    stateId: string
    countryId: string
  }> = []

  for (const city of cities) {
    const countryId = countryIdMap.get(city.oldCountryId)
    const stateId = stateIdMap.get(city.oldStateId)

    if (!countryId) {
      console.warn(
        `Warning: City "${city.name}" references unknown country ID ${city.oldCountryId}`
      )
      continue
    }
    if (!stateId) {
      console.warn(`Warning: City "${city.name}" references unknown state ID ${city.oldStateId}`)
      continue
    }

    cityBatch.push({
      id: uuidv7(),
      name: city.name,
      stateId,
      countryId,
    })

    if (cityBatch.length >= batchSize) {
      await prisma.city.createMany({ data: cityBatch })
      cityCount += cityBatch.length
      cityBatch.length = 0
      process.stdout.write(".")
    }
  }

  // Insert remaining cities
  if (cityBatch.length > 0) {
    await prisma.city.createMany({ data: cityBatch })
    cityCount += cityBatch.length
  }

  console.log(`\nCreated ${cityCount} cities`)

  // Seed timezones
  await seedTimezones(prisma)

  console.log("Seeding complete!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
