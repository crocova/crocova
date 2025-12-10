import { Injectable } from "@nestjs/common"
import { ApplicationEvent, ApplicationEventAction } from "@prisma/client"
import { InputJsonValue } from "@prisma/client/runtime/library"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { ApplicationEventDto } from "../dtos/application-event.dto"

type ApplicationEventWithUser = ApplicationEvent & {
  user?: {
    id: string
    name: string | null
    email: string
    image: string | null
  } | null
}

const userSelect = {
  id: true,
  name: true,
  email: true,
  image: true,
}

@Injectable()
export class ApplicationEventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(event: ApplicationEventWithUser): ApplicationEventDto {
    return plainToInstance(
      ApplicationEventDto,
      {
        ...event,
        metadata: event.metadata as Record<string, unknown> | null,
        user: event.user
          ? plainToInstance(UserSummaryDto, event.user, { excludeExtraneousValues: true })
          : null,
      },
      { excludeExtraneousValues: true }
    )
  }

  async create(data: {
    action: ApplicationEventAction
    applicationId: string
    userId?: string
    metadata?: Record<string, unknown>
  }): Promise<ApplicationEventDto> {
    const event = await this.prisma.applicationEvent.create({
      data: {
        action: data.action,
        applicationId: data.applicationId,
        userId: data.userId,
        metadata: (data.metadata || null) as InputJsonValue | null,
      },
      include: {
        user: { select: userSelect },
      },
    })

    return this.toDto(event)
  }

  async findByApplicationId(
    applicationId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ data: ApplicationEventDto[]; total: number }> {
    const [events, total] = await Promise.all([
      this.prisma.applicationEvent.findMany({
        where: { applicationId },
        include: {
          user: { select: userSelect },
        },
        orderBy: { createdAt: "desc" },
        take: options?.limit,
        skip: options?.offset,
      }),
      this.prisma.applicationEvent.count({ where: { applicationId } }),
    ])

    return {
      data: events.map((e) => this.toDto(e)),
      total,
    }
  }
}
