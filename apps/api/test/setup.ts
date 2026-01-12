// Environment variables are loaded in setup-env.ts (via setupFiles)
// which runs before test files are imported

import { resetDatabase } from "./utils/test-database"
import { disconnectTestPrisma, getTestPrismaClient } from "./utils/test-prisma"
import { cleanTestBucket, initTestBucket } from "./utils/test-s3"

// Increase Jest timeout for database operations
jest.setTimeout(60000)

beforeAll(async () => {
  // Reset database (applies migrations fresh)
  await resetDatabase()

  // Verify connection
  const prisma = getTestPrismaClient()
  await prisma.$connect()

  // Initialize MinIO bucket for document tests
  try {
    await initTestBucket()
  } catch {
    // S3 bucket initialization failed (MinIO may not be running)
  }
})

afterAll(async () => {
  // Clean S3 bucket
  try {
    await cleanTestBucket()
  } catch {
    // Ignore S3 cleanup errors
  }

  await disconnectTestPrisma()
})
