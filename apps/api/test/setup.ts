import * as path from "path"

import * as dotenv from "dotenv"

import { resetDatabase } from "./utils/test-database"
import { disconnectTestPrisma, getTestPrismaClient } from "./utils/test-prisma"

// Load test environment variables
dotenv.config({ path: path.resolve(__dirname, "../.env.test") })

// Increase Jest timeout for database operations
jest.setTimeout(30000)

beforeAll(async () => {
  console.log("\n[E2E Setup] Initializing test database...")

  // Reset database (applies migrations fresh)
  await resetDatabase()

  // Verify connection
  const prisma = getTestPrismaClient()
  await prisma.$connect()

  console.log("[E2E Setup] Test database ready\n")
})

afterAll(async () => {
  console.log("\n[E2E Teardown] Cleaning up...")
  await disconnectTestPrisma()
  console.log("[E2E Teardown] Complete\n")
})
