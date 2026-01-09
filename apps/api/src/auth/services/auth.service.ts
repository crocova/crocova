import { Inject, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { JwtService } from "@nestjs/jwt"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { EmailService } from "../../email/email.service"
import { InvitationsService } from "../../invitations/services/invitations.service"
import { OrganizationInvitationsService } from "../../organization-invitations/services/organization-invitations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { UsersService } from "../../users/services/users.service"
import { AuthLoginResponseDto, AuthTokensDto } from "../dtos"
import { AuthEventsService } from "./auth-events.service"
import { SessionsService } from "./sessions.service"

export interface JwtPayload {
  sub: string
  email: string
  role: string
  status: string
  iat?: number
  exp?: number
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(getLoggerToken(AuthService.name))
    private readonly logger: CrocovaLogger,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly sessionsService: SessionsService,
    private readonly authEventsService: AuthEventsService,
    private readonly invitationsService: InvitationsService,
    private readonly organizationInvitationsService: OrganizationInvitationsService,
    private readonly emailService: EmailService
  ) {}

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async googleLogin(googleUser: any, request?: any): Promise<AuthLoginResponseDto> {
    // Check if user exists or create new one
    let user = await this.usersService.findByEmail(googleUser.email)

    if (!user) {
      // Check if there's a pending invitation
      const invitations = await this.invitationsService.findAll()
      const invitation = invitations.find(
        (inv) => inv.email === googleUser.email && inv.status === "PENDING"
      )

      if (invitation) {
        // Create user with invitation role
        user = await this.usersService.createOrUpdateFromOAuth({
          email: googleUser.email,
          name: googleUser.name,
          image: googleUser.picture,
          provider: googleUser.provider,
          providerId: googleUser.providerId,
          accessToken: googleUser.accessToken,
          refreshToken: googleUser.refreshToken,
          scope:
            "email profile https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/calendar.freebusy",
        })

        // Accept the invitation
        await this.invitationsService.accept(invitation.token, user.id)

        // Send welcome email
        await this.emailService.sendWelcome({
          to: user.email,
          name: user.name || "User",
        })
      } else {
        // Check superadmin whitelist first (higher priority)
        const superadminWhitelist =
          this.configService.get<string[]>("app.superadminWhitelist") || []
        const isSuperadmin = superadminWhitelist.includes(googleUser.email)

        // Check if this email is in admin whitelist
        const adminWhitelist = this.configService.get<string[]>("app.adminWhitelist") || []
        const isAdmin = adminWhitelist.includes(googleUser.email)

        // Check for pending organization invitation BEFORE creating user (to get timezoneId)
        const orgInvitation = await this.organizationInvitationsService.findPendingByEmail(
          googleUser.email
        )

        // Create user without invitation (pending status unless admin/superadmin)
        // If there's an org invitation, use its timezoneId; otherwise defaults to UTC
        user = await this.usersService.createOrUpdateFromOAuth({
          email: googleUser.email,
          name: googleUser.name,
          image: googleUser.picture,
          provider: googleUser.provider,
          providerId: googleUser.providerId,
          accessToken: googleUser.accessToken,
          refreshToken: googleUser.refreshToken,
          scope:
            "email profile https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/calendar.freebusy",
          timezoneId: orgInvitation?.timezoneId,
        })

        if (isSuperadmin) {
          // Update to superadmin role and active status
          user = await this.usersService.update(user.id, {
            role: "SUPERADMIN",
            status: "ACTIVE",
          })
        } else if (isAdmin) {
          // Update to admin role and active status
          user = await this.usersService.update(user.id, {
            role: "ADMIN",
            status: "ACTIVE",
          })
        } else if (orgInvitation) {
          // Accept the org invitation (creates membership and activates user)
          await this.organizationInvitationsService.accept(orgInvitation.token, user.id)

          // Refresh user to get updated status
          user = await this.usersService.findById(user.id)

          // Guard against edge case where user was deleted between accept and findById
          if (!user) {
            throw new NotFoundException("User not found after invitation acceptance")
          }

          // Send welcome email
          await this.emailService.sendWelcome({
            to: user.email,
            name: user.name || "User",
          })
        }
      }
    } else {
      // Update existing user
      user = await this.usersService.createOrUpdateFromOAuth({
        email: googleUser.email,
        name: googleUser.name,
        image: googleUser.picture,
        provider: googleUser.provider,
        providerId: googleUser.providerId,
        accessToken: googleUser.accessToken,
        refreshToken: googleUser.refreshToken,
        scope:
          "email profile https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/calendar.freebusy",
      })

      // Check whitelists for existing users too (allows role upgrades)
      const superadminWhitelist = this.configService.get<string[]>("app.superadminWhitelist") || []
      const isSuperadmin = superadminWhitelist.includes(googleUser.email)

      const adminWhitelist = this.configService.get<string[]>("app.adminWhitelist") || []
      const isAdmin = adminWhitelist.includes(googleUser.email)

      if (isSuperadmin && user.role !== "SUPERADMIN") {
        user = await this.usersService.update(user.id, {
          role: "SUPERADMIN",
          status: "ACTIVE",
        })
      } else if (isAdmin && user.role !== "ADMIN" && user.role !== "SUPERADMIN") {
        user = await this.usersService.update(user.id, {
          role: "ADMIN",
          status: "ACTIVE",
        })
      } else if (user.status !== "ACTIVE") {
        // For existing users who are not active, check for pending org invitation
        this.logger.log(`User ${googleUser.email} is not active, checking for org invitation...`)
        const orgInvitation = await this.organizationInvitationsService.findPendingByEmail(
          googleUser.email
        )

        this.logger.log(
          `Org invitation found: ${orgInvitation ? `Yes (token: ${orgInvitation.token.substring(0, 8)}...)` : "No"}`
        )

        if (orgInvitation) {
          // Accept the org invitation (creates membership and activates user)
          this.logger.log(`Accepting org invitation for ${googleUser.email}...`)
          await this.organizationInvitationsService.accept(orgInvitation.token, user.id)

          // Refresh user to get updated status
          user = await this.usersService.findById(user.id)
          this.logger.log(`User status after accept: ${user.status}`)

          // Send welcome email
          await this.emailService.sendWelcome({
            to: user.email,
            name: user.name || "User",
          })
        }
      }
    }

    // Check if user is active
    if (user.status !== "ACTIVE") {
      throw new UnauthorizedException(
        "Your account is not active. Please contact an administrator."
      )
    }

    // Log the sign-in event
    const requestInfo = request
      ? this.authEventsService.getRequestInfo(request)
      : { ipAddress: null, userAgent: null }
    await this.authEventsService.logSignIn({
      userId: user.id,
      email: user.email,
      ipAddress: requestInfo.ipAddress || undefined,
      userAgent: requestInfo.userAgent || undefined,
      metadata: { method: "google" },
    })

    const tokens = await this.generateTokens(user)

    // Create session
    await this.sessionsService.create(user.id)

    return {
      ...tokens,
      user,
    }
  }

  async refreshTokens(userId: string, refreshToken: string): Promise<AuthTokensDto> {
    const user = await this.usersService.findById(userId)

    if (!user || user.status !== "ACTIVE") {
      throw new UnauthorizedException("Access denied")
    }

    // Verify the refresh token (in production, you'd want to store and validate these)
    const payload = this.jwtService.verify(refreshToken, {
      secret: this.configService.get<string>("jwt.refreshSecret"),
    })

    if (payload.sub !== userId) {
      throw new UnauthorizedException("Invalid refresh token")
    }

    // Log token refresh
    await this.authEventsService.logTokenRefresh({
      userId: user.id,
      email: user.email,
    })

    return this.generateTokens(user)
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async logout(sessionToken: string, userId: string, request?: any): Promise<void> {
    // Delete the session
    await this.sessionsService.delete(sessionToken)

    // Log the sign-out event
    const requestInfo = request
      ? this.authEventsService.getRequestInfo(request)
      : { ipAddress: null, userAgent: null }
    await this.authEventsService.logSignOut({
      userId,
      ipAddress: requestInfo.ipAddress || undefined,
      userAgent: requestInfo.userAgent || undefined,
    })
  }

  private async generateTokens(user: UserDto): Promise<AuthTokensDto> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>("jwt.secret"),
        expiresIn: "15m",
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>("jwt.refreshSecret"),
        expiresIn: "30d",
      }),
    ])

    return {
      accessToken,
      refreshToken,
    }
  }
}
