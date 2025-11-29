import { Module } from "@nestjs/common"
import { PassportModule } from "@nestjs/passport"
import { JwtModule } from "@nestjs/jwt"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { AuthService } from "./services/auth.service"
import { AuthController } from "./controllers/auth.controller"
import { JwtStrategy } from "./strategies/jwt.strategy"
import { GoogleStrategy } from "./strategies/google.strategy"
import { RefreshTokenStrategy } from "./strategies/refresh-token.strategy"
import { SessionsService } from "./services/sessions.service"
import { AuthEventsService } from "./services/auth-events.service"
import { SessionsRepository } from "./repositories/sessions.repository"
import { AuthEventsRepository } from "./repositories/auth-events.repository"
import { UsersModule } from "../users/users.module"
import { InvitationsModule } from "../invitations/invitations.module"
import { OrganizationInvitationsModule } from "../organization-invitations/organization-invitations.module"
import { EmailModule } from "../email/email.module"

@Module({
  imports: [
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
