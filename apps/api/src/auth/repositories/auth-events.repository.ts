import { Injectable } from "@nestjs/common"
import { AuthEvent, AuthEventAction, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { AuthEventDto } from "../dtos"

@Injectable()
export class AuthEventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(event: AuthEvent): AuthEventDto {
    return plainToInstance(AuthEventDto, event, { excludeExtraneousValues: true })
  }

  async create(data: {
    action: AuthEventAction
    userId?: string
    email?: string
    ipAddress?: string
    userAgent?: string
    metadata?: Record<string, unknown>
  }): Promise<AuthEventDto> {
    const event = await this.prisma.authEvent.create({
      data: {
        action: data.action,
        userId: data.userId,
        email: data.email,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        metadata: data.metadata as Prisma.InputJsonValue,
      },
    })

    return this.toDto(event)
  }

  async findByUser(userId: string, limit: number = 100): Promise<AuthEventDto[]> {
    const events = await this.prisma.authEvent.findMany({
      where: { userId },
      take: limit,
      orderBy: { createdAt: "desc" },
    })

    return events.map((e) => this.toDto(e))
  }

  async findByEmail(email: string, limit: number = 100): Promise<AuthEventDto[]> {
    const events = await this.prisma.authEvent.findMany({
      where: { email },
      take: limit,
      orderBy: { createdAt: "desc" },
    })

    return events.map((e) => this.toDto(e))
  }
}
