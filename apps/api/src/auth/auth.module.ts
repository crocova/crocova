import { Module } from "@nestjs/common"
import { PassportModule } from "@nestjs/passport"
import { JwtModule } from "@nestjs/jwt"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { AuthService } from "./auth.service"
import { AuthController } from "./auth.controller"
import { JwtStrategy } from "./strategies/jwt.strategy"
import { GoogleStrategy } from "./strategies/google.strategy"
import { RefreshTokenStrategy } from "./strategies/refresh-token.strategy"
import { SessionsService } from "./sessions.service"
import { UsersModule } from "../users/users.module"
import { InvitationsModule } from "../invitations/invitations.module"
import { OrganizationInvitationsModule } from "../organization-invitations/organization-invitations.module"
import { AuditModule } from "../audit/audit.module"
import { EmailModule } from "../email/email.module"

@Module({
  imports: [
    ConfigModule,
    UsersModule,
    InvitationsModule,
    OrganizationInvitationsModule,
    AuditModule,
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
  providers: [AuthService, SessionsService, JwtStrategy, GoogleStrategy, RefreshTokenStrategy],
  exports: [AuthService, SessionsService],
})
export class AuthModule {}
