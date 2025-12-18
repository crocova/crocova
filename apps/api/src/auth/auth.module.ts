import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { JwtModule } from "@nestjs/jwt"
import { PassportModule } from "@nestjs/passport"

import { CrocovaLoggerModule } from "@crocova/logger"

import { EmailModule } from "../email/email.module"
import { InvitationsModule } from "../invitations/invitations.module"
import { OrganizationInvitationsModule } from "../organization-invitations/organization-invitations.module"
import { UsersModule } from "../users/users.module"
import { AuthController } from "./controllers/auth.controller"
import { AuthEventsRepository } from "./repositories/auth-events.repository"
import { SessionsRepository } from "./repositories/sessions.repository"
import { AuthEventsService } from "./services/auth-events.service"
import { AuthService } from "./services/auth.service"
import { SessionsService } from "./services/sessions.service"
import { GoogleStrategy } from "./strategies/google.strategy"
import { JwtStrategy } from "./strategies/jwt.strategy"
import { RefreshTokenStrategy } from "./strategies/refresh-token.strategy"

@Module({
  imports: [
    CrocovaLoggerModule.forFeature(["AuthService", "AuthEventsService", "SessionsService"]),
    ConfigModule,
    UsersModule,
    InvitationsModule,
    OrganizationInvitationsModule,
    EmailModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>("jwt.secret"),
        signOptions: { expiresIn: "15m" },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionsService,
    AuthEventsService,
    SessionsRepository,
    AuthEventsRepository,
    JwtStrategy,
    GoogleStrategy,
    RefreshTokenStrategy,
  ],
  exports: [AuthService, SessionsService, AuthEventsService],
})
export class AuthModule {}
