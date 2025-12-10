import { ForbiddenException, Injectable, Logger, NotFoundException } from "@nestjs/common"
import { UserRole, UserStatus } from "@prisma/client"

import { OrganizationMembersRepository } from "../../organization-members/repositories/organization-members.repository"
import { AccountPublicDto } from "../dtos/account.dto"
import { CreateUserDto } from "../dtos/create-user.dto"
import { UpdateUserDto } from "../dtos/update-user.dto"
import { UserDto } from "../dtos/user.dto"
import { AccountsRepository } from "../repositories/accounts.repository"
import { UserFindAllParams, UsersRepository } from "../repositories/users.repository"

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name)

  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly accountsRepository: AccountsRepository,
    private readonly organizationMembersRepository: OrganizationMembersRepository
  ) {}

  async findByEmail(email: string): Promise<UserDto | null> {
    return this.usersRepository.findByEmail(email)
  }

  async findById(id: string): Promise<UserDto | null> {
    return this.usersRepository.findById(id)
  }

  async create(data: CreateUserDto): Promise<UserDto> {
    return this.usersRepository.create(data)
  }

  async update(id: string, data: UpdateUserDto): Promise<UserDto> {
    const user = await this.usersRepository.findById(id)
    if (!user) {
      throw new NotFoundException("User not found")
    }

    return this.usersRepository.update(id, data)
  }

  async delete(id: string): Promise<UserDto> {
    const user = await this.usersRepository.findById(id)
    if (!user) {
      throw new NotFoundException("User not found")
    }

    return this.usersRepository.delete(id)
  }

  async findAll(params?: UserFindAllParams): Promise<UserDto[]> {
    return this.usersRepository.findAll(params)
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
  }): Promise<UserDto> {
    // Check if user exists
    const existingUser = await this.usersRepository.findByEmail(profile.email)

    if (existingUser) {
      // Update user info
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
    return this.usersRepository.createWithAccount({
      email: profile.email,
      name: profile.name,
      image: profile.image,
      role: UserRole.USER,
      status: UserStatus.PENDING,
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
   * Disconnect an OAuth account from a user
   * Revokes the token with Google and soft-deletes the account
   */
  async disconnectAccount(userId: string, accountId: string): Promise<void> {
    // Find the account
    const account = await this.accountsRepository.findById(accountId)

    if (!account) {
      throw new NotFoundException("Account not found")
    }

    // Verify the account belongs to the user
    if (account.userId !== userId) {
      throw new ForbiddenException("You can only disconnect your own accounts")
    }

    // Revoke the token with Google (best effort - don't fail if revocation fails)
    if (account.refreshToken) {
      try {
        const response = await fetch("https://oauth2.googleapis.com/revoke", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({ token: account.refreshToken }),
        })

        if (!response.ok) {
          this.logger.warn(
            `Failed to revoke Google token for account ${accountId}: ${response.status}`
          )
        } else {
          this.logger.log(`Successfully revoked Google token for account ${accountId}`)
        }
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        this.logger.warn(`Error revoking Google token for account ${accountId}: ${errorMessage}`)
      }
    }

    // Soft-delete the account
    await this.accountsRepository.softDelete(accountId)
  }
}
