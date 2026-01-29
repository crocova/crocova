import { BullModule } from "@nestjs/bull"
import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { EventEmitterModule } from "@nestjs/event-emitter"

import { CrocovaLoggerModule, LoggerMiddleware } from "@crocova/logger"

import { AdminModule } from "./admin/admin.module"
import { AppController } from "./app.controller"
import { AppService } from "./app.service"
import { ApplicantsModule } from "./applicants/applicants.module"
import { ApplicationsModule } from "./applications/applications.module"
import { AuthModule } from "./auth/auth.module"
import { AvailabilityModule } from "./availability/availability.module"
import { CareerPageModule } from "./career-page/career-page.module"
import { PublicCacheModule } from "./common/cache/cache.module"
import { CommonModule } from "./common/common.module"
import configuration from "./config/configuration"
import { validate } from "./config/env.validation"
import { DepartmentsModule } from "./departments/departments.module"
import { DocumentsModule } from "./documents/documents.module"
import { EmailTemplatesModule } from "./email-templates/email-templates.module"
import { EmailModule } from "./email/email.module"
import { HealthModule } from "./health/health.module"
import { InterviewTemplatesModule } from "./interview-templates/interview-templates.module"
import { InterviewerPoolsModule } from "./interviewer-pools/interviewer-pools.module"
import { InvitationsModule } from "./invitations/invitations.module"
import { JobPostingsModule } from "./job-postings/job-postings.module"
import { JobQuestionGroupsModule } from "./job-question-groups/job-question-groups.module"
import { JourneysModule } from "./journeys/journeys.module"
import { LlmModule } from "./llm"
import { LocationsModule } from "./locations/locations.module"
import { OrganizationInvitationsModule } from "./organization-invitations/organization-invitations.module"
import { OrganizationMembersModule } from "./organization-members/organization-members.module"
import { OrganizationsModule } from "./organizations/organizations.module"
import { PermissionsModule } from "./permissions/permissions.module"
import { PrismaModule } from "./prisma/prisma.module"
import { RemindersModule } from "./reminders/reminders.module"
import { RolesModule } from "./roles/roles.module"
import { SchedulingModule } from "./scheduling/scheduling.module"
import { TeamMembersModule } from "./team-members/team-members.module"
import { TeamsModule } from "./teams/teams.module"
import { TimezonesModule } from "./timezones/timezones.module"
import { UsersModule } from "./users/users.module"

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate,
    }),
    CrocovaLoggerModule,
    EventEmitterModule.forRoot({
      // Use wildcards for flexibility
      wildcard: true,
      // Maximum listeners per event
      maxListeners: 10,
      // Verbose mode for debugging
      verboseMemoryLeak: true,
    }),
    // Bull queue for durable job scheduling (retries, scheduled tasks)
    BullModule.forRoot({
      redis: process.env.REDIS_URL || {
        host: process.env.REDIS_HOST || "localhost",
        port: parseInt(process.env.REDIS_PORT || "6379", 10),
      },
    }),
    CommonModule,
    PublicCacheModule,
    PrismaModule,
    LlmModule,
    EmailModule,
    AuthModule,
    UsersModule,
    InvitationsModule,
    HealthModule,
    // Organization management
    OrganizationsModule,
    OrganizationMembersModule,
    OrganizationInvitationsModule,
    // RBAC - Permissions and Roles
    PermissionsModule,
    RolesModule,
    DepartmentsModule,
    JobQuestionGroupsModule,
    JobPostingsModule,
    CareerPageModule,
    LocationsModule,
    EmailTemplatesModule,
    JourneysModule,
    // Applicants and Applications
    ApplicantsModule,
    ApplicationsModule,
    DocumentsModule,
    // Team management
    TeamsModule,
    TeamMembersModule,
    // Interviewer pools and scheduling
    InterviewerPoolsModule,
    InterviewTemplatesModule,
    SchedulingModule,
    AvailabilityModule,
    RemindersModule,
    // Timezones
    TimezonesModule,
    // Platform admin
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes("*")
  }
}
