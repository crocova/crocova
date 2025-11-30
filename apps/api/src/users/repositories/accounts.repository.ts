import { Injectable } from "@nestjs/common"
import { Account } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { AccountDto } from "../dtos/account.dto"

@Injectable()
export class AccountsRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(account: Account): AccountDto {
    return plainToInstance(
      AccountDto,
      {
        ...account,
        tokenType: account.token_type,
        createdAt: account.created_at,
        updatedAt: account.updated_at,
      },
      { excludeExtraneousValues: true }
    )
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

  async create(data: {
    provider: string
    providerAccountId: string
    type: string
    userId: string
  }): Promise<AccountDto> {
    const account = await this.prisma.account.create({
      data,
    })

    return this.toDto(account)
  }
}
