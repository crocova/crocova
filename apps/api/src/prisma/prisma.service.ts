import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { getPrismaClient, closePrismaConnection } from "./prisma.factory"
import { PrismaClient } from "@prisma/client"

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private prismaClient: PrismaClient

  constructor(private configService: ConfigService) {
    const databaseUrl = this.configService.get<string>("database.url")
    if (!databaseUrl) {
      throw new Error("DATABASE_URL is not configured")
    }
    this.prismaClient = getPrismaClient(databaseUrl)

    // Bind all properties
    this.account = this.prismaClient.account
    this.user = this.prismaClient.user
    this.session = this.prismaClient.session
    this.verificationToken = this.prismaClient.verificationToken
    this.invitation = this.prismaClient.invitation
    this.auditLog = this.prismaClient.auditLog
    this.organizations = this.prismaClient.organizations
    this.organization_members = this.prismaClient.organization_members
    this.organization_invitations = this.prismaClient.organization_invitations
    this.teams = this.prismaClient.teams
    this.team_members = this.prismaClient.team_members

    this.$connect = this.prismaClient.$connect.bind(this.prismaClient)
    this.$disconnect = this.prismaClient.$disconnect.bind(this.prismaClient)
    this.$transaction = this.prismaClient.$transaction.bind(this.prismaClient)
    this.$queryRaw = this.prismaClient.$queryRaw.bind(this.prismaClient)
    this.$executeRaw = this.prismaClient.$executeRaw.bind(this.prismaClient)
  }

  account: PrismaClient["account"]
  user: PrismaClient["user"]
  session: PrismaClient["session"]
  verificationToken: PrismaClient["verificationToken"]
  invitation: PrismaClient["invitation"]
  auditLog: PrismaClient["auditLog"]
  organizations: PrismaClient["organizations"]
  organization_members: PrismaClient["organization_members"]
  organization_invitations: PrismaClient["organization_invitations"]
  teams: PrismaClient["teams"]
  team_members: PrismaClient["team_members"]

  $connect: PrismaClient["$connect"]
  $disconnect: PrismaClient["$disconnect"]
  $transaction: PrismaClient["$transaction"]
  $queryRaw: PrismaClient["$queryRaw"]
  $executeRaw: PrismaClient["$executeRaw"]

  async onModuleInit() {
    await this.$connect()
  }

  async onModuleDestroy() {
    await closePrismaConnection()
  }
}
