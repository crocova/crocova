import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"

let prismaClient: PrismaClient | null = null
let pool: Pool | null = null

export function getPrismaClient(databaseUrl: string): PrismaClient {
  if (!prismaClient) {
    const isProduction = databaseUrl.includes("rds.amazonaws.com")
    pool = new Pool({
      connectionString: databaseUrl,
      ssl: isProduction ? { rejectUnauthorized: false } : false,
    })
    const adapter = new PrismaPg(pool)
    prismaClient = new PrismaClient({ adapter })
  }
  return prismaClient
}

export async function closePrismaConnection() {
  if (prismaClient) {
    await prismaClient.$disconnect()
    prismaClient = null
  }
  if (pool) {
    await pool.end()
    pool = null
  }
}
