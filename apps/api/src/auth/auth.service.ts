import { Injectable, UnauthorizedException } from "@nestjs/common"
import { JwtService } from "@nestjs/jwt"
import { ConfigService } from "@nestjs/config"
import { UsersService } from "../users/users.service"
import { SessionsService } from "./sessions.service"
import { AuditService } from "../audit/audit.service"
import { InvitationsService } from "../invitations/invitations.service"
import { EmailService } from "../email/email.service"
import { User } from "@prisma/client"

export interface JwtPayload {
  sub: string
  email: string
  role: string
  status: string
  iat?: number
  exp?: number
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private sessionsService: SessionsService,
    private auditService: AuditService,
    private invitationsService: InvitationsService,
    private emailService: EmailService
  ) {}

  async googleLogin(googleUser: any, request?: any): Promise<AuthTokens & { user: any }> {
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
        })

        // Accept the invitation
        await this.invitationsService.accept(invitation.token, user.id)

        // Send welcome email
        await this.emailService.sendWelcome({
          to: user.email,
          name: user.name || "User",
        })
      } else {
        // Check if this email is in admin whitelist
        const adminWhitelist = this.configService.get<string[]>("app.adminWhitelist") || []
        const isAdmin = adminWhitelist.includes(googleUser.email)

        // Create user without invitation (pending status unless admin)
        user = await this.usersService.createOrUpdateFromOAuth({
          email: googleUser.email,
          name: googleUser.name,
          image: googleUser.picture,
          provider: googleUser.provider,
          providerId: googleUser.providerId,
        })

        if (isAdmin) {
          // Update to admin role and active status
          user = await this.usersService.update(user.id, {
            role: "ADMIN",
            status: "ACTIVE",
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
      })
    }

    // Check if user is active
    if (user.status !== "ACTIVE") {
      throw new UnauthorizedException(
        "Your account is not active. Please contact an administrator."
      )
    }

    // Log the sign-in event
    const auditInfo = request ? this.auditService.getRequestInfo(request) : {}
    await this.auditService.log({
      action: "USER_SIGN_IN",
      userId: user.id,
      targetId: user.id,
      targetType: "User",
      metadata: { method: "google" },
      ...auditInfo,
    })

    const tokens = await this.generateTokens(user)

    // Create session
    await this.sessionsService.create(user.id)

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
        image: user.image,
      },
    }
  }

  async refreshTokens(userId: string, refreshToken: string): Promise<AuthTokens> {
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
    await this.auditService.log({
      action: "TOKEN_REFRESHED",
      userId: user.id,
      targetId: user.id,
      targetType: "User",
    })

    return this.generateTokens(user)
  }

  async logout(sessionToken: string, userId: string, request?: any): Promise<void> {
    // Delete the session
    await this.sessionsService.delete(sessionToken)

    // Log the sign-out event
    const auditInfo = request ? this.auditService.getRequestInfo(request) : {}
    await this.auditService.log({
      action: "USER_SIGN_OUT",
      userId,
      targetId: userId,
      targetType: "User",
      ...auditInfo,
    })
  }

  async validateSession(sessionToken: string): Promise<User | null> {
    const session = await this.sessionsService.validate(sessionToken)

    if (!session || !("user" in session)) {
      return null
    }

    const user = await this.usersService.findById((session as any).user.id)

    if (!user || user.status !== "ACTIVE") {
      return null
    }

    return user
  }

  private async generateTokens(user: User): Promise<AuthTokens> {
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

  async validateInvitationAccess(token: string, email: string): Promise<boolean> {
    try {
      const invitation = await this.invitationsService.validateInvitation(token, email)
      return invitation !== null
    } catch {
      return false
    }
  }
}
