import { Injectable, NotFoundException } from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { User, UserStatus, UserRole, Prisma } from "@prisma/client"

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    })
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    })
  }

  async create(data: {
    email: string
    name: string
    image?: string
    role?: UserRole
    status?: UserStatus
  }): Promise<User> {
    return this.prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        image: data.image,
        role: data.role || UserRole.USER,
        status: data.status || UserStatus.PENDING,
      },
    })
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    const user = await this.findById(id)
    if (!user) {
      throw new NotFoundException("User not found")
    }

    return this.prisma.user.update({
      where: { id },
      data,
    })
  }

  async delete(id: string): Promise<User> {
    const user = await this.findById(id)
    if (!user) {
      throw new NotFoundException("User not found")
    }

    return this.prisma.user.delete({
      where: { id },
    })
  }

  async findAll(params?: {
    skip?: number
    take?: number
    where?: Prisma.UserWhereInput
    orderBy?: Prisma.UserOrderByWithRelationInput
  }): Promise<User[]> {
    const { skip, take, where, orderBy } = params || {}

    return this.prisma.user.findMany({
      skip,
      take,
      where,
      orderBy,
    })
  }

  async createOrUpdateFromOAuth(profile: {
    email: string
    name: string
    image?: string
    provider: string
    providerId: string
  }): Promise<User> {
    // Check if user exists
    const existingUser = await this.findByEmail(profile.email)

    if (existingUser) {
      // Update user info
      const updatedUser = await this.update(existingUser.id, {
        name: profile.name,
        image: profile.image,
      })

      // Check if account already linked
      const account = await this.prisma.account.findUnique({
        where: {
          provider_providerAccountId: {
            provider: profile.provider,
            providerAccountId: profile.providerId,
          },
        },
      })

      if (!account) {
        // Link new provider account
        await this.prisma.account.create({
          data: {
            provider: profile.provider,
            providerAccountId: profile.providerId,
            type: "oauth",
            userId: existingUser.id,
          },
        })
      }

      return updatedUser
    }

    // Create new user with linked account
    const newUser = await this.prisma.user.create({
      data: {
        email: profile.email,
        name: profile.name,
        image: profile.image,
        role: UserRole.USER,
        status: UserStatus.PENDING, // Will need invitation validation
        accounts: {
          create: {
            provider: profile.provider,
            providerAccountId: profile.providerId,
            type: "oauth",
          },
        },
      },
    })

    return newUser
  }
}
