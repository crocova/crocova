import { Injectable, NotFoundException } from "@nestjs/common"
import { UsersRepository } from "../repositories/users.repository"
import { AccountsRepository } from "../repositories/accounts.repository"
import { UserStatus, UserRole, Prisma } from "@prisma/client"
import { UserDto } from "../dtos/user.dto"
import { CreateUserDto } from "../dtos/create-user.dto"
import { UpdateUserDto } from "../dtos/update-user.dto"

@Injectable()
export class UsersService {
  constructor(
    private usersRepository: UsersRepository,
    private accountsRepository: AccountsRepository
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

    return this.usersRepository.update(id, data as Prisma.UserUpdateInput)
  }

  async delete(id: string): Promise<UserDto> {
    const user = await this.usersRepository.findById(id)
    if (!user) {
      throw new NotFoundException("User not found")
    }

    return this.usersRepository.delete(id)
  }

  async findAll(params?: {
    skip?: number
    take?: number
    where?: Prisma.UserWhereInput
    orderBy?: Prisma.UserOrderByWithRelationInput
  }): Promise<UserDto[]> {
    return this.usersRepository.findAll(params)
  }

  async createOrUpdateFromOAuth(profile: {
    email: string
    name: string
    image?: string
    provider: string
    providerId: string
  }): Promise<UserDto> {
    // Check if user exists
    const existingUser = await this.usersRepository.findByEmail(profile.email)

    if (existingUser) {
      // Update user info
      const updatedUser = await this.usersRepository.update(existingUser.id, {
        name: profile.name,
        image: profile.image,
      })

      // Check if account already linked
      const account = await this.accountsRepository.findByProviderAndId(
        profile.provider,
        profile.providerId
      )

      if (!account) {
        // Link new provider account
        await this.accountsRepository.create({
          provider: profile.provider,
          providerAccountId: profile.providerId,
          type: "oauth",
          userId: existingUser.id,
        })
      }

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
      },
    })
  }
}
