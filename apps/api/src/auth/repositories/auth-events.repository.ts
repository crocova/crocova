import { Injectable } from "@nestjs/common"
import { auth_events, AuthEventAction, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { AuthEventDto } from "../dtos"

@Injectable()
export class AuthEventsRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(event: auth_events): AuthEventDto {
    return plainToInstance(
      AuthEventDto,
      {
        ...event,
        userId: event.user_id,
        ipAddress: event.ip_address,
        userAgent: event.user_agent,
        createdAt: event.created_at,
      },
      { excludeExtraneousValues: true }
    )
  }

  async create(data: {
    action: AuthEventAction
    userId?: string
    email?: string
    ipAddress?: string
    userAgent?: string
    metadata?: Record<string, unknown>
  }): Promise<AuthEventDto> {
    const event = await this.prisma.auth_events.create({
      data: {
        action: data.action,
        user_id: data.userId,
        email: data.email,
        ip_address: data.ipAddress,
        user_agent: data.userAgent,
        metadata: data.metadata as Prisma.InputJsonValue,
      },
    })

    return this.toDto(event)
  }

  async findByUser(userId: string, limit: number = 100): Promise<AuthEventDto[]> {
    const events = await this.prisma.auth_events.findMany({
      where: { user_id: userId },
      take: limit,
      orderBy: { created_at: "desc" },
    })

    return events.map((e) => this.toDto(e))
  }

  async findByEmail(email: string, limit: number = 100): Promise<AuthEventDto[]> {
    const events = await this.prisma.auth_events.findMany({
      where: { email },
      take: limit,
      orderBy: { created_at: "desc" },
    })

    return events.map((e) => this.toDto(e))
  }
}
