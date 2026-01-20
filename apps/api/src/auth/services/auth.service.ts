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

// Role upgrade result from whitelist check
interface WhitelistRoleResult {
  role: "SUPERADMIN" | "ADMIN"
  status: "ACTIVE"
}

@Injectable()
export class AuthService {
  /**
   * Google OAuth scope for email, profile, Gmail send, and Calendar access
   */
  private readonly GOOGLE_OAUTH_SCOPE =
    "email profile https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.freebusy"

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

  /**
   * Check if email is in admin whitelists and return role upgrade info
   */
  private checkWhitelistRole(email: string): WhitelistRoleResult | null {
    const superadminWhitelist = this.configService.get<string[]>("app.superadminWhitelist") || []
    if (superadminWhitelist.includes(email)) {
      return { role: "SUPERADMIN", status: "ACTIVE" }
    }
    const adminWhitelist = this.configService.get<string[]>("app.adminWhitelist") || []
    if (adminWhitelist.includes(email)) {
      return { role: "ADMIN", status: "ACTIVE" }
    }
    return null
  }

  /**
   * Apply whitelist role upgrade to a user if applicable
   */
  private async applyWhitelistRoleUpgrade(user: UserDto): Promise<UserDto> {
    const roleUpgrade = this.checkWhitelistRole(user.email)
    if (!roleUpgrade) return user

    const shouldUpgradeToSuperadmin =
      roleUpgrade.role === "SUPERADMIN" && user.role !== "SUPERADMIN"
    const shouldUpgradeToAdmin =
      roleUpgrade.role === "ADMIN" && user.role !== "ADMIN" && user.role !== "SUPERADMIN"

    if (shouldUpgradeToSuperadmin || shouldUpgradeToAdmin) {
      return this.usersService.update(user.id, roleUpgrade)
    }
    return user
  }

  /**
   * Handle new user creation when they have a pending invitation
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async handleNewUserWithInvitation(googleUser: any, invitation: any): Promise<UserDto> {
    const user = await this.usersService.createOrUpdateFromOAuth({
      email: googleUser.email,
      name: googleUser.name,
      image: googleUser.picture,
      provider: googleUser.provider,
      providerId: googleUser.providerId,
      accessToken: googleUser.accessToken,
      refreshToken: googleUser.refreshToken,
      scope: this.GOOGLE_OAUTH_SCOPE,
    })

    await this.invitationsService.accept(invitation.token, user.id)
    await this.emailService.sendWelcome({ to: user.email, name: user.name || "User" })

    return user
  }

  /**
   * Handle new user creation without invitation (check whitelists and org invitation)
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async handleNewUserWithoutInvitation(googleUser: any): Promise<UserDto> {
    const roleUpgrade = this.checkWhitelistRole(googleUser.email)
    const orgInvitation = await this.organizationInvitationsService.findPendingByEmail(
      googleUser.email
    )

    let user = await this.usersService.createOrUpdateFromOAuth({
      email: googleUser.email,
      name: googleUser.name,
      image: googleUser.picture,
      provider: googleUser.provider,
      providerId: googleUser.providerId,
      accessToken: googleUser.accessToken,
      refreshToken: googleUser.refreshToken,
      scope: this.GOOGLE_OAUTH_SCOPE,
      timezoneId: orgInvitation?.timezoneId,
    })

    if (roleUpgrade) {
      user = await this.usersService.update(user.id, roleUpgrade)
    } else if (orgInvitation) {
      user = await this.acceptOrgInvitationAndWelcome(orgInvitation.token, user.id, user.email)
    }

    return user
  }

  /**
   * Handle existing user OAuth update and role upgrades
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async handleExistingUserUpdate(googleUser: any, existingUser: UserDto): Promise<UserDto> {
    let user = await this.usersService.createOrUpdateFromOAuth({
      email: googleUser.email,
      name: googleUser.name,
      image: googleUser.picture,
      provider: googleUser.provider,
      providerId: googleUser.providerId,
      accessToken: googleUser.accessToken,
      refreshToken: googleUser.refreshToken,
      scope: this.GOOGLE_OAUTH_SCOPE,
    })

    // Check and apply whitelist role upgrades
    user = await this.applyWhitelistRoleUpgrade(user)

    // For non-active users without role upgrade, check for pending org invitation
    if (user.status !== "ACTIVE" && user.role === existingUser.role) {
      this.logger.log(`User ${googleUser.email} is not active, checking for org invitation...`)
      const orgInvitation = await this.organizationInvitationsService.findPendingByEmail(
        googleUser.email
      )
      this.logger.log(
        `Org invitation found: ${orgInvitation ? `Yes (token: ${orgInvitation.token.substring(0, 8)}...)` : "No"}`
      )
      if (orgInvitation) {
        user = await this.acceptOrgInvitationAndWelcome(orgInvitation.token, user.id, user.email)
      }
    }

    return user
  }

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
        user = await this.handleNewUserWithInvitation(googleUser, invitation)
      } else {
        user = await this.handleNewUserWithoutInvitation(googleUser)
      }
    } else {
      user = await this.handleExistingUserUpdate(googleUser, user)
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

  /**
   * Accept an organization invitation and send welcome email
   * Handles the common flow for both new and existing users accepting org invitations
   */
  private async acceptOrgInvitationAndWelcome(
    invitationToken: string,
    userId: string,
    userEmail: string
  ): Promise<UserDto> {
    this.logger.log(`Accepting org invitation for ${userEmail}...`)

    // Accept the org invitation (creates membership and activates user)
    await this.organizationInvitationsService.accept(invitationToken, userId)

    // Refresh user to get updated status
    const refreshedUser = await this.usersService.findById(userId)

    // Guard against edge case where user was deleted between accept and findById
    if (!refreshedUser) {
      throw new NotFoundException("User not found after invitation acceptance")
    }

    this.logger.log(`User status after accept: ${refreshedUser.status}`)

    // Send welcome email
    await this.emailService.sendWelcome({
      to: refreshedUser.email,
      name: refreshedUser.name || "User",
    })

    return refreshedUser
  }
}
