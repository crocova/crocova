import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common"
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"

// Create a connection pool for the adapter
const connectionString = process.env.DATABASE_URL!
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prismaClient = new PrismaClient({ adapter })

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  account = prismaClient.account
  user = prismaClient.user
  session = prismaClient.session
  verificationToken = prismaClient.verificationToken
  invitation = prismaClient.invitation
  auditLog = prismaClient.auditLog
  organizations = prismaClient.organizations
  organization_members = prismaClient.organization_members
  organization_invitations = prismaClient.organization_invitations
  teams = prismaClient.teams
  team_members = prismaClient.team_members

  $connect = prismaClient.$connect.bind(prismaClient)
  $disconnect = prismaClient.$disconnect.bind(prismaClient)
  $transaction = prismaClient.$transaction.bind(prismaClient)
  $queryRaw = prismaClient.$queryRaw.bind(prismaClient)
  $executeRaw = prismaClient.$executeRaw.bind(prismaClient)

  async onModuleInit() {
    await this.$connect()
  }

  async onModuleDestroy() {
    await this.$disconnect()
    await pool.end()
  }
}
