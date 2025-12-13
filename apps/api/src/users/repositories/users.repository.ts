import { Injectable } from "@nestjs/common"
import { Prisma, User, UserRole, UserStatus } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { UpdateUserDto } from "../dtos/update-user.dto"
import { UserDto } from "../dtos/user.dto"

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(user: User): UserDto {
    return plainToInstance(UserDto, user, { excludeExtraneousValues: true })
  }

  async findById(id: string): Promise<UserDto | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    })

    return user ? this.toDto(user) : null
  }

  async findByEmail(email: string): Promise<UserDto | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    })

    return user ? this.toDto(user) : null
  }

  async update(id: string, data: UpdateUserDto): Promise<UserDto> {
    const user = await this.prisma.user.update({
      where: { id },
      data: data as Prisma.UserUpdateInput,
    })

    return this.toDto(user)
  }

  async createWithAccount(data: {
    email: string
    name: string
    image?: string
    role?: UserRole
    status?: UserStatus
    account: {
      provider: string
      providerAccountId: string
      type: string
      accessToken?: string
      refreshToken?: string
      expiresAt?: number
      scope?: string
    }
  }): Promise<UserDto> {
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        image: data.image,
        role: data.role || UserRole.USER,
        status: data.status || UserStatus.PENDING,
        accounts: {
          create: data.account,
        },
      },
    })

    return this.toDto(user)
  }
}
