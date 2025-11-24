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
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
