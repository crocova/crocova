/**
 * Timezone Seed Data
 *
 * Uses comprehensive timezone data from omsrivastava/timezones-list
 * https://github.com/omsrivastava/timezones-list
 */

import { PrismaClient } from "@prisma/client"
import { uuidv7 } from "uuidv7"

export interface TimezoneData {
  id: string
  code: string
  label: string
  utcOffset: string
  region: string
}

interface RawTimezoneData {
  label: string
  tzCode: string
  name: string
  utc: string
}

// Use require for JSON to avoid ts-node default import issues
// eslint-disable-next-line @typescript-eslint/no-require-imports
const timezonesData = require("./timezones-data.json") as RawTimezoneData[]

/**
 * Extract region from IANA timezone code
 */
function getRegion(tzCode: string): string {
  const parts = tzCode.split("/")
  return parts[0] || "Other"
}

/**
 * Generate timezone data from the JSON source
 */
export function generateTimezoneData(): TimezoneData[] {
  return timezonesData.map((tz) => ({
    id: uuidv7(),
    code: tz.tzCode,
    label: tz.name, // "(GMT-05:00) New York, Brooklyn, Queens..."
    utcOffset: tz.utc,
    region: getRegion(tz.tzCode),
  }))
}

/**
 * Seed timezones to database
 */
export async function seedTimezones(prisma: PrismaClient): Promise<void> {
  console.log("Seeding timezones...")

  const timezoneData = generateTimezoneData()

  // Use upsert to handle both new installs and updates
  let created = 0
  let updated = 0

  for (const tz of timezoneData) {
    const existing = await prisma.timezone.findUnique({
      where: { code: tz.code },
    })

    if (existing) {
      // Update label and offset if changed
      if (existing.label !== tz.label || existing.utcOffset !== tz.utcOffset) {
        await prisma.timezone.update({
          where: { code: tz.code },
          data: {
            label: tz.label,
            utcOffset: tz.utcOffset,
          },
        })
        updated++
      }
    } else {
      // Create new timezone
      await prisma.timezone.create({
        data: tz,
      })
      created++
    }

    // Progress indicator
    if ((created + updated) % 50 === 0) {
      process.stdout.write(".")
    }
  }

  console.log(`\nTimezones: ${created} created, ${updated} updated (${timezoneData.length} total)`)
}

// Allow running directly
if (require.main === module) {
  const prisma = new PrismaClient()
  seedTimezones(prisma)
    .catch((e) => {
      console.error(e)
      process.exit(1)
    })
    .finally(async () => {
      await prisma.$disconnect()
    })
}
