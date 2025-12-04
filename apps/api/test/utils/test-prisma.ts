import { PrismaClient } from "@prisma/client"

let testPrismaClient: PrismaClient | null = null

export function getTestPrismaClient(): PrismaClient {
  if (!testPrismaClient) {
    testPrismaClient = new PrismaClient({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
    })
  }
  return testPrismaClient
}

export async function disconnectTestPrisma(): Promise<void> {
  if (testPrismaClient) {
    await testPrismaClient.$disconnect()
    testPrismaClient = null
  }
}
