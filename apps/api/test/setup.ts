// Environment variables are loaded in setup-env.ts (via setupFiles)
// which runs before test files are imported

import { resetDatabase } from "./utils/test-database"
import { disconnectTestPrisma, getTestPrismaClient } from "./utils/test-prisma"
import { cleanTestBucket, initTestBucket } from "./utils/test-s3"

// Increase Jest timeout for database operations
jest.setTimeout(60000)

beforeAll(async () => {
  console.log("\n[E2E Setup] Initializing test database...")

  // Reset database (applies migrations fresh)
  await resetDatabase()

  // Verify connection
  const prisma = getTestPrismaClient()
  await prisma.$connect()

  console.log("[E2E Setup] Test database ready")

  // Initialize MinIO bucket for document tests
  console.log("[E2E Setup] Initializing test S3 bucket...")
  try {
    await initTestBucket()
    console.log("[E2E Setup] Test S3 bucket ready\n")
  } catch {
    console.log("[E2E Setup] Warning: Could not initialize S3 bucket (MinIO may not be running)\n")
  }
})

afterAll(async () => {
  console.log("\n[E2E Teardown] Cleaning up...")

  // Clean S3 bucket
  try {
    await cleanTestBucket()
  } catch {
    // Ignore S3 cleanup errors
  }

  await disconnectTestPrisma()
  console.log("[E2E Teardown] Complete\n")
})
