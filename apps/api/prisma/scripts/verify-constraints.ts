/**
 * Database Constraint Verification Script
 *
 * Verifies that database-level constraints (not expressible in Prisma schema)
 * exist in the database. Run this as part of CI/CD or after deployments.
 *
 * Usage: pnpm db:verify-constraints
 */

import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

interface IndexInfo {
  indexname: string
}

interface ConstraintCheck {
  name: string
  description: string
  query: string
  expectedIndex: string
}

// Define all database constraints that need verification
const constraints: ConstraintCheck[] = [
  {
    name: "unique_active_journey_execution",
    description: "Partial unique index preventing duplicate active journey executions",
    query: `
      SELECT indexname FROM pg_indexes
      WHERE tablename = 'journey_executions'
      AND indexname = 'unique_active_journey_execution'
    `,
    expectedIndex: "unique_active_journey_execution",
  },
]

async function verifyConstraints(): Promise<void> {
  console.log("🔍 Verifying database constraints...\n")
  console.log("=".repeat(60))

  let allPassed = true

  for (const constraint of constraints) {
    try {
      const result = await prisma.$queryRawUnsafe<IndexInfo[]>(constraint.query)

      if (result.length === 0) {
        console.log(`❌ MISSING: ${constraint.name}`)
        console.log(`   ${constraint.description}`)
        console.log(`   Fix: Run 'pnpm prisma migrate deploy'\n`)
        allPassed = false
      } else {
        console.log(`✅ ${constraint.name}`)
        console.log(`   ${constraint.description}\n`)
      }
    } catch (error) {
      console.log(`⚠️  ERROR checking ${constraint.name}:`)
      console.log(`   ${error instanceof Error ? error.message : String(error)}\n`)
      allPassed = false
    }
  }

  console.log("=".repeat(60))

  await prisma.$disconnect()

  if (!allPassed) {
    console.log("\n❌ Some constraints are missing or could not be verified.")
    console.log("   Run 'pnpm prisma migrate deploy' to apply pending migrations.\n")
    process.exit(1)
  }

  console.log("\n✅ All database constraints verified successfully!\n")
}

verifyConstraints().catch((error) => {
  console.error("Fatal error:", error)
  process.exit(1)
})
