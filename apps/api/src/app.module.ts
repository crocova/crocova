import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { AppController } from "./app.controller"
import { AppService } from "./app.service"
import { AuthModule } from "./auth/auth.module"
import { UsersModule } from "./users/users.module"
import { PrismaModule } from "./prisma/prisma.module"
import { EmailModule } from "./email/email.module"
import { InvitationsModule } from "./invitations/invitations.module"
import { AuditModule } from "./audit/audit.module"
import { HealthModule } from "./health/health.module"
import { OrganizationsModule } from "./organizations/organizations.module"
import { OrganizationMembersModule } from "./organization-members/organization-members.module"
import { OrganizationInvitationsModule } from "./organization-invitations/organization-invitations.module"
import { TeamsModule } from "./teams/teams.module"
import { TeamMembersModule } from "./team-members/team-members.module"
import { AdminModule } from "./admin/admin.module"
import configuration from "./config/configuration"
import { validate } from "./config/env.validation"

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate,
    }),
    PrismaModule,
    EmailModule,
    AuthModule,
    UsersModule,
    InvitationsModule,
    AuditModule,
    HealthModule,
    // Organization management
    OrganizationsModule,
    OrganizationMembersModule,
    OrganizationInvitationsModule,
    // Team management
    TeamsModule,
    TeamMembersModule,
    // Platform admin
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
