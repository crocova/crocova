import { INestApplication, ValidationPipe } from "@nestjs/common"
import { Test, TestingModule } from "@nestjs/testing"

import { AppModule } from "../../src/app.module"
import { JwtAuthGuard } from "../../src/auth/guards/jwt-auth.guard"
import { PermissionsGuard } from "../../src/permissions/guards/permissions.guard"
import { PrismaService } from "../../src/prisma/prisma.service"
import { MockJwtAuthGuard, MockPermissionsGuard } from "./test-auth"
import { getTestPrismaClient } from "./test-prisma"

export interface TestAppOptions {
  /** Override the JWT auth guard (default: true) */
  mockAuth?: boolean
}

/**
 * Creates a configured NestJS test application
 */
export async function createTestApp(options: TestAppOptions = {}): Promise<INestApplication> {
  const { mockAuth = true } = options

  const prisma = getTestPrismaClient()

  const moduleBuilder = Test.createTestingModule({
    imports: [AppModule],
  })

  // Override PrismaService to use test database
  moduleBuilder.overrideProvider(PrismaService).useValue({
    // Model delegates
    get account() {
      return prisma.account
    },
    get user() {
      return prisma.user
    },
    get session() {
      return prisma.session
    },
    get verificationToken() {
      return prisma.verificationToken
    },
    get invitation() {
      return prisma.invitation
    },
    get authEvent() {
      return prisma.authEvent
    },
    get organizationEvent() {
      return prisma.organizationEvent
    },
    get organization() {
      return prisma.organization
    },
    get organizationMember() {
      return prisma.organizationMember
    },
    get organizationInvitation() {
      return prisma.organizationInvitation
    },
    get team() {
      return prisma.team
    },
    get teamMember() {
      return prisma.teamMember
    },
    get country() {
      return prisma.country
    },
    get state() {
      return prisma.state
    },
    get city() {
      return prisma.city
    },
    get department() {
      return prisma.department
    },
    get jobPosting() {
      return prisma.jobPosting
    },
    get jobPostingLocation() {
      return prisma.jobPostingLocation
    },
    get jobPostingEvent() {
      return prisma.jobPostingEvent
    },
    get applicant() {
      return prisma.applicant
    },
    get application() {
      return prisma.application
    },
    get applicationEvent() {
      return prisma.applicationEvent
    },
    get emailTemplate() {
      return prisma.emailTemplate
    },
    get emailTemplateEvent() {
      return prisma.emailTemplateEvent
    },
    get emailTemplateUsage() {
      return prisma.emailTemplateUsage
    },
    get timezone() {
      return prisma.timezone
    },
    get careerPage() {
      return prisma.careerPage
    },
    get careerPagePerk() {
      return prisma.careerPagePerk
    },
    get careerPageVersion() {
      return prisma.careerPageVersion
    },
    get jobQuestionGroup() {
      return prisma.jobQuestionGroup
    },
    get jobPostingQuestionGroupReference() {
      return prisma.jobPostingQuestionGroupReference
    },
    get jobPostingVersion() {
      return prisma.jobPostingVersion
    },
    // Roles and permissions model delegates
    get customRole() {
      return prisma.customRole
    },
    get rolePermission() {
      return prisma.rolePermission
    },
    get userPermission() {
      return prisma.userPermission
    },
    get permissionEvent() {
      return prisma.permissionEvent
    },
    // Prisma client methods
    $connect: () => prisma.$connect(),
    $disconnect: () => prisma.$disconnect(),
    $transaction: prisma.$transaction.bind(prisma),
    $queryRaw: prisma.$queryRaw.bind(prisma),
    $executeRaw: prisma.$executeRaw.bind(prisma),
    // Lifecycle hooks (no-op for tests)
    onModuleInit: () => Promise.resolve(),
    onModuleDestroy: () => Promise.resolve(),
  })

  // Mock auth guards if requested
  if (mockAuth) {
    moduleBuilder.overrideGuard(JwtAuthGuard).useClass(MockJwtAuthGuard)
    moduleBuilder.overrideGuard(PermissionsGuard).useClass(MockPermissionsGuard)
  }

  const moduleFixture: TestingModule = await moduleBuilder.compile()

  const app = moduleFixture.createNestApplication()

  // Apply same configuration as main.ts
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    })
  )

  await app.init()

  return app
}

/**
 * Close and cleanup test application
 * NestJS handles Bull/Redis cleanup through module lifecycle
 */
export async function closeTestApp(app: INestApplication): Promise<void> {
  await app.close()
}
