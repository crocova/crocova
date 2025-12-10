import { Injectable } from "@nestjs/common"
import { Prisma, User, UserRole, UserStatus } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { CreateUserDto } from "../dtos/create-user.dto"
import { UpdateUserDto } from "../dtos/update-user.dto"
import { UserDto } from "../dtos/user.dto"

// Re-export types for use by services (optional query params)
export interface UserFindAllParams {
  skip?: number
  take?: number
  where?: {
    id?: string
    email?: string
    status?: UserStatus
    role?: UserRole
  }
  orderBy?: {
    [key: string]: "asc" | "desc"
  }
}

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(user: User): UserDto {
    return plainToInstance(UserDto, user, { excludeExtraneousValues: true })
  }

  private toDtoArray(users: User[]): UserDto[] {
    return users.map((user) => this.toDto(user))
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

  async findAll(params?: UserFindAllParams): Promise<UserDto[]> {
    const { skip, take, where, orderBy } = params || {}

    const users = await this.prisma.user.findMany({
      skip,
      take,
      where: where as Prisma.UserWhereInput,
      orderBy: orderBy as Prisma.UserOrderByWithRelationInput,
    })

    return this.toDtoArray(users)
  }

  async create(data: CreateUserDto): Promise<UserDto> {
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        image: data.image,
        role: data.role || UserRole.USER,
        status: data.status || UserStatus.PENDING,
      },
    })

    return this.toDto(user)
  }

  async update(id: string, data: UpdateUserDto): Promise<UserDto> {
    const user = await this.prisma.user.update({
      where: { id },
      data: data as Prisma.UserUpdateInput,
    })

    return this.toDto(user)
  }

  async delete(id: string): Promise<UserDto> {
    const user = await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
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
