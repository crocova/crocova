import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common"
import { PrismaClient } from "@prisma/client"

import { closePrismaConnection, getPrismaClient } from "./prisma.factory"

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private prismaClient: PrismaClient

  constructor() {
    this.prismaClient = getPrismaClient()

    // Bind all properties
    this.account = this.prismaClient.account
    this.user = this.prismaClient.user
    this.session = this.prismaClient.session
    this.verificationToken = this.prismaClient.verificationToken
    this.invitation = this.prismaClient.invitation
    this.auth_events = this.prismaClient.auth_events
    this.organization_events = this.prismaClient.organization_events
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
  auth_events: PrismaClient["auth_events"]
  organization_events: PrismaClient["organization_events"]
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
