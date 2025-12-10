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

  async findById(id: string): Promise<AccountDto | null> {
    const account = await this.prisma.account.findUnique({
      where: { id },
    })

    return account ? this.toDto(account) : null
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

  async findByProviderAndId(
    provider: string,
    providerAccountId: string
  ): Promise<AccountDto | null> {
    const account = await this.prisma.account.findUnique({
      where: {
        provider_providerAccountId: {
          provider,
          providerAccountId,
        },
      },
    })

    return account ? this.toDto(account) : null
  }

  async findByUserId(userId: string): Promise<AccountDto[]> {
    const accounts = await this.prisma.account.findMany({
      where: {
        userId,
        deletedAt: null,
      },
    })

    return accounts.map((account) => this.toDto(account))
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

  async create(data: {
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
    const encryptedData = {
      ...data,
      accessToken: this.encryptionService.encryptOptional(data.accessToken),
      refreshToken: this.encryptionService.encryptOptional(data.refreshToken),
    }

    const account = await this.prisma.account.create({
      data: encryptedData,
    })

    return this.toDto(account)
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

  async softDelete(id: string): Promise<void> {
    await this.prisma.account.update({
      where: { id },
      data: { deletedAt: new Date() },
    })
  }
}
