import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common"
import { PrismaClient } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { closePrismaConnection, getPrismaClient } from "./prisma.factory"

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private prismaClient: PrismaClient

  constructor(
    @Inject(getLoggerToken(PrismaService.name))
    private readonly logger: CrocovaLogger
  ) {
    this.prismaClient = getPrismaClient()
  }

  // Model delegates - use getters to properly delegate to the underlying client
  get account() {
    return this.prismaClient.account
  }
  get user() {
    return this.prismaClient.user
  }
  get session() {
    return this.prismaClient.session
  }
  get verificationToken() {
    return this.prismaClient.verificationToken
  }
  get invitation() {
    return this.prismaClient.invitation
  }
  get authEvent() {
    return this.prismaClient.authEvent
  }
  get organizationEvent() {
    return this.prismaClient.organizationEvent
  }
  get organization() {
    return this.prismaClient.organization
  }
  get organizationMember() {
    return this.prismaClient.organizationMember
  }
  get organizationInvitation() {
    return this.prismaClient.organizationInvitation
  }
  get team() {
    return this.prismaClient.team
  }
  get teamMember() {
    return this.prismaClient.teamMember
  }
  get country() {
    return this.prismaClient.country
  }
  get state() {
    return this.prismaClient.state
  }
  get city() {
    return this.prismaClient.city
  }
  get department() {
    return this.prismaClient.department
  }
  get jobQuestionGroup() {
    return this.prismaClient.jobQuestionGroup
  }
  get jobPosting() {
    return this.prismaClient.jobPosting
  }
  get jobPostingLocation() {
    return this.prismaClient.jobPostingLocation
  }
  get jobPostingEvent() {
    return this.prismaClient.jobPostingEvent
  }
  get jobPostingQuestionGroupReference() {
    return this.prismaClient.jobPostingQuestionGroupReference
  }
  get jobPostingVersion() {
    return this.prismaClient.jobPostingVersion
  }
  get applicant() {
    return this.prismaClient.applicant
  }
  get application() {
    return this.prismaClient.application
  }
  get applicationEvent() {
    return this.prismaClient.applicationEvent
  }
  get emailTemplate() {
    return this.prismaClient.emailTemplate
  }
  get emailTemplateUsage() {
    return this.prismaClient.emailTemplateUsage
  }
  get emailTemplateEvent() {
    return this.prismaClient.emailTemplateEvent
  }

  // Journey models
  get journey() {
    return this.prismaClient.journey
  }
  get journeyJobPosting() {
    return this.prismaClient.journeyJobPosting
  }
  get journeyStep() {
    return this.prismaClient.journeyStep
  }
  get journeyStepNotification() {
    return this.prismaClient.journeyStepNotification
  }
  get journeyExecution() {
    return this.prismaClient.journeyExecution
  }
  get journeyStepExecution() {
    return this.prismaClient.journeyStepExecution
  }
  get journeyEvent() {
    return this.prismaClient.journeyEvent
  }
  get journeyApprovalDecision() {
    return this.prismaClient.journeyApprovalDecision
  }
  get notificationDispatchLog() {
    return this.prismaClient.notificationDispatchLog
  }

  // Interviewer pool models
  get interviewerPool() {
    return this.prismaClient.interviewerPool
  }
  get interviewerPoolMember() {
    return this.prismaClient.interviewerPoolMember
  }
  get scheduledInterview() {
    return this.prismaClient.scheduledInterview
  }
  get interviewParticipant() {
    return this.prismaClient.interviewParticipant
  }

  // Availability and scheduling models
  get interviewerAvailability() {
    return this.prismaClient.interviewerAvailability
  }
  get interviewerBlockedTime() {
    return this.prismaClient.interviewerBlockedTime
  }
  get interviewReminder() {
    return this.prismaClient.interviewReminder
  }

  // Interview template model
  get interviewTemplate() {
    return this.prismaClient.interviewTemplate
  }

  // Timezone model
  get timezone() {
    return this.prismaClient.timezone
  }

  // Career page models
  get careerPage() {
    return this.prismaClient.careerPage
  }
  get careerPagePerk() {
    return this.prismaClient.careerPagePerk
  }
  get careerPageVersion() {
    return this.prismaClient.careerPageVersion
  }

  // RBAC models
  get customRole() {
    return this.prismaClient.customRole
  }
  get rolePermission() {
    return this.prismaClient.rolePermission
  }
  get userPermission() {
    return this.prismaClient.userPermission
  }
  get permissionEvent() {
    return this.prismaClient.permissionEvent
  }

  // Prisma client methods
  get $connect() {
    return this.prismaClient.$connect.bind(this.prismaClient)
  }
  get $disconnect() {
    return this.prismaClient.$disconnect.bind(this.prismaClient)
  }
  get $transaction() {
    return this.prismaClient.$transaction.bind(this.prismaClient)
  }
  get $queryRaw() {
    return this.prismaClient.$queryRaw.bind(this.prismaClient)
  }
  get $queryRawUnsafe(): typeof this.prismaClient.$queryRawUnsafe {
    return this.prismaClient.$queryRawUnsafe.bind(this.prismaClient)
  }
  get $executeRaw() {
    return this.prismaClient.$executeRaw.bind(this.prismaClient)
  }

  async onModuleInit() {
    this.logger.log("Connecting to database")
    await this.prismaClient.$connect()
    this.logger.log("Database connected")
  }

  async onModuleDestroy() {
    this.logger.log("Disconnecting from database")
    await closePrismaConnection()
  }
}
