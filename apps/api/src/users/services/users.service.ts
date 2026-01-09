import { Inject, Injectable, NotFoundException } from "@nestjs/common"
import { UserRole, UserStatus } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { OrganizationMembersRepository } from "../../organization-members/repositories/organization-members.repository"
import { TimezonesService } from "../../timezones/services/timezones.service"
import { AccountPublicDto } from "../dtos/account.dto"
import { UpdateUserDto } from "../dtos/update-user.dto"
import { UserDto } from "../dtos/user.dto"
import { AccountsRepository } from "../repositories/accounts.repository"
import { UsersRepository } from "../repositories/users.repository"

@Injectable()
export class UsersService {
  constructor(
    @Inject(getLoggerToken(UsersService.name))
    private readonly logger: CrocovaLogger,
    private readonly usersRepository: UsersRepository,
    private readonly accountsRepository: AccountsRepository,
    private readonly organizationMembersRepository: OrganizationMembersRepository,
    private readonly timezonesService: TimezonesService
  ) {}

  // Helper to redact UUID - show only last segment
  private redactId(id: string): string {
    const parts = id.split("-")
    return parts.length > 1 ? `***-${parts[parts.length - 1]}` : id.slice(-8)
  }

  // Helper to redact email - show first char + domain
  private redactEmail(email: string): string {
    const [local, domain] = email.split("@")
    if (!domain) return "***"
    return `${local[0] || ""}***@${domain}`
  }

  async findByEmail(email: string): Promise<UserDto | null> {
    return this.usersRepository.findByEmail(email)
  }

  async findById(id: string): Promise<UserDto | null> {
    return this.usersRepository.findById(id)
  }

  async update(id: string, data: UpdateUserDto): Promise<UserDto> {
    const user = await this.usersRepository.findById(id)
    if (!user) {
      throw new NotFoundException("User not found")
    }

    const updatedUser = await this.usersRepository.update(id, data)
    this.logger.log("User updated", { userId: this.redactId(id), fields: Object.keys(data) })
    return updatedUser
  }

  async createOrUpdateFromOAuth(profile: {
    email: string
    name: string
    image?: string
    provider: string
    providerId: string
    accessToken?: string
    refreshToken?: string
    scope?: string
    timezoneId?: string // Optional - will use UTC if not provided
  }): Promise<UserDto> {
    // Check if user exists
    const existingUser = await this.usersRepository.findByEmail(profile.email)

    if (existingUser) {
      // Update user info
      this.logger.log("OAuth user updated", {
        userId: this.redactId(existingUser.id),
        email: this.redactEmail(profile.email),
        provider: profile.provider,
      })
      const updatedUser = await this.usersRepository.update(existingUser.id, {
        name: profile.name,
        image: profile.image,
      })

      // Upsert account with tokens (create or update)
      await this.accountsRepository.upsertByProviderAndId({
        provider: profile.provider,
        providerAccountId: profile.providerId,
        type: "oauth",
        userId: existingUser.id,
        accessToken: profile.accessToken,
        refreshToken: profile.refreshToken,
        scope: profile.scope,
        // Access tokens typically expire in 1 hour
        expiresAt: profile.accessToken ? Math.floor(Date.now() / 1000) + 3600 : undefined,
      })

      return updatedUser
    }

    // Create new user with linked account
    // Use provided timezone or default to UTC
    const timezoneId = profile.timezoneId || (await this.timezonesService.getUtcTimezoneId())

    this.logger.log("New OAuth user created", {
      email: this.redactEmail(profile.email),
      provider: profile.provider,
    })
    return this.usersRepository.createWithAccount({
      email: profile.email,
      name: profile.name,
      image: profile.image,
      role: UserRole.USER,
      status: UserStatus.PENDING,
      timezoneId,
      account: {
        provider: profile.provider,
        providerAccountId: profile.providerId,
        type: "oauth",
        accessToken: profile.accessToken,
        refreshToken: profile.refreshToken,
        scope: profile.scope,
        expiresAt: profile.accessToken ? Math.floor(Date.now() / 1000) + 3600 : undefined,
      },
    })
  }

  /**
   * Get connected email accounts for a user (Google accounts with Gmail scope)
   * Returns public DTOs without sensitive token data
   */
  async getConnectedEmailAccounts(userId: string): Promise<AccountPublicDto[]> {
    const accounts = await this.accountsRepository.findByUserIdAndProvider(userId, "google")
    const user = await this.usersRepository.findById(userId)

    return accounts
      .filter((account) => account.scope?.includes("gmail.send"))
      .map((account) => ({
        id: account.id,
        userId: account.userId,
        type: account.type,
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        email: user?.email || "",
        userName: user?.name || null,
        image: user?.image || null,
        scope: account.scope,
        hasValidTokens: !!(account.refreshToken && account.accessToken),
        createdAt: account.createdAt,
        updatedAt: account.updatedAt,
      }))
  }

  /**
   * Get connected email accounts for all members of an organization
   * Returns public DTOs without sensitive token data
   */
  async getConnectedEmailAccountsForOrganization(
    organizationId: string
  ): Promise<AccountPublicDto[]> {
    // Get all organization members with their user data
    const members = await this.organizationMembersRepository.findAll(organizationId)

    // Build user lookup map from members
    const userIds = members.map((m) => m.userId)
    const userMap = new Map(members.map((m) => [m.userId, m.user]))

    // Get all Gmail accounts for these users
    const accounts = await this.accountsRepository.findByUserIdsAndProvider(userIds, "google")

    // Filter for gmail.send scope and map to public DTO
    return accounts
      .filter((account) => account.scope?.includes("gmail.send"))
      .map((account) => {
        const user = userMap.get(account.userId)
        return {
          id: account.id,
          userId: account.userId,
          type: account.type,
          provider: account.provider,
          providerAccountId: account.providerAccountId,
          email: user?.email || "",
          userName: user?.name || null,
          image: user?.image || null,
          scope: account.scope,
          hasValidTokens: !!(account.refreshToken && account.accessToken),
          createdAt: account.createdAt,
          updatedAt: account.updatedAt,
        }
      })
  }

  /**
   * Get Google Calendar connection status for a user
   * Used to determine if the user needs to re-authenticate for calendar access
   */
  async getCalendarConnectionStatus(userId: string): Promise<{
    connected: boolean
    hasCalendarScope: boolean
    requiresReauth: boolean
  }> {
    const accounts = await this.accountsRepository.findByUserIdAndProvider(userId, "google")

    if (accounts.length === 0) {
      return {
        connected: false,
        hasCalendarScope: false,
        requiresReauth: true,
      }
    }

    const account = accounts[0]
    const hasCalendarScope = account.scope?.includes("calendar.freebusy") || false
    const hasValidTokens = !!(account.refreshToken && account.accessToken)

    return {
      connected: hasValidTokens,
      hasCalendarScope,
      requiresReauth: !hasCalendarScope || !hasValidTokens,
    }
  }
}
