import { Injectable } from "@nestjs/common"
import { Account } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { EncryptionService } from "../../common/services/encryption.service"
import { PrismaService } from "../../prisma/prisma.service"
import { AccountDto } from "../dtos/account.dto"

@Injectable()
export class AccountsRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encryptionService: EncryptionService
  ) {}

  private toDto(account: Account): AccountDto {
    const dto = plainToInstance(AccountDto, account, { excludeExtraneousValues: true })
    // Decrypt tokens when reading from database
    dto.accessToken = this.encryptionService.decryptOptional(dto.accessToken)
    dto.refreshToken = this.encryptionService.decryptOptional(dto.refreshToken)
    return dto
  }

  async findByIdWithUser(id: string): Promise<(AccountDto & { userEmail: string }) | null> {
    const account = await this.prisma.account.findUnique({
      where: { id },
      include: { user: { select: { email: true } } },
    })

    if (!account) return null

    return {
      ...this.toDto(account),
      userEmail: account.user.email,
    }
  }

  async findByUserIdAndProvider(userId: string, provider: string): Promise<AccountDto[]> {
    const accounts = await this.prisma.account.findMany({
      where: {
        userId,
        provider,
        deletedAt: null,
      },
    })

    return accounts.map((account) => this.toDto(account))
  }

  async findByUserIdsAndProvider(userIds: string[], provider: string): Promise<AccountDto[]> {
    const accounts = await this.prisma.account.findMany({
      where: {
        userId: { in: userIds },
        provider,
        deletedAt: null,
      },
    })

    return accounts.map((account) => this.toDto(account))
  }

  async updateTokens(
    id: string,
    data: {
      accessToken?: string
      refreshToken?: string
      expiresAt?: number
    }
  ): Promise<AccountDto> {
    // Encrypt tokens before storage
    const encryptedData = {
      ...data,
      accessToken: data.accessToken ? this.encryptionService.encrypt(data.accessToken) : undefined,
      refreshToken: data.refreshToken
        ? this.encryptionService.encrypt(data.refreshToken)
        : undefined,
    }

    const account = await this.prisma.account.update({
      where: { id },
      data: encryptedData,
    })

    return this.toDto(account)
  }

  /**
   * Find a Google account by organization that has a refresh token.
   * Used as fallback for sending emails when no specific sender is configured.
   */
  async findGoogleAccountByOrganization(
    organizationId: string
  ): Promise<(AccountDto & { userEmail: string }) | null> {
    const account = await this.prisma.account.findFirst({
      where: {
        user: {
          organizationMembers: {
            some: { organizationId },
          },
        },
        provider: "google",
        refreshToken: { not: null },
      },
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: "asc" },
    })

    if (!account) return null

    return {
      ...this.toDto(account),
      userEmail: account.user.email,
    }
  }

  async upsertByProviderAndId(data: {
    provider: string
    providerAccountId: string
    type: string
    userId: string
    accessToken?: string
    refreshToken?: string
    expiresAt?: number
    tokenType?: string
    scope?: string
  }): Promise<AccountDto> {
    // Encrypt tokens before storage
    const encryptedAccessToken = this.encryptionService.encryptOptional(data.accessToken)
    const encryptedRefreshToken = this.encryptionService.encryptOptional(data.refreshToken)

    // Only include fields in update when explicitly provided to avoid clearing existing tokens
    const updateData: Record<string, unknown> = {}
    if (data.accessToken !== undefined) updateData.accessToken = encryptedAccessToken
    if (data.refreshToken !== undefined) updateData.refreshToken = encryptedRefreshToken
    if (data.expiresAt !== undefined) updateData.expiresAt = data.expiresAt
    if (data.tokenType !== undefined) updateData.tokenType = data.tokenType
    if (data.scope !== undefined) updateData.scope = data.scope

    const account = await this.prisma.account.upsert({
      where: {
        provider_providerAccountId: {
          provider: data.provider,
          providerAccountId: data.providerAccountId,
        },
      },
      update: updateData,
      create: {
        ...data,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
      },
    })

    return this.toDto(account)
  }
}
