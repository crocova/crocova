import { Injectable } from "@nestjs/common"
import { JourneyEventAction, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { JourneyEventDto } from "../dtos/journey-event.dto"

@Injectable()
export class JourneyEventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(event: {
    id: string
    action: JourneyEventAction
    journeyId: string | null
    executionId: string | null
    stepId: string | null
    organizationId: string
    userId: string | null
    metadata: unknown
    createdAt: Date
    user?: { id: string; name: string | null; email: string; image: string | null } | null
  }): JourneyEventDto {
    return plainToInstance(
      JourneyEventDto,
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
    action: JourneyEventAction
    journeyId?: string | null
    executionId?: string | null
    stepId?: string | null
    organizationId: string
    userId?: string | null
    metadata?: Record<string, unknown>
  }): Promise<JourneyEventDto> {
    const event = await this.prisma.journeyEvent.create({
      data: {
        action: data.action,
        journeyId: data.journeyId ?? null,
        executionId: data.executionId ?? null,
        stepId: data.stepId ?? null,
        organizationId: data.organizationId,
        userId: data.userId ?? null,
        metadata: data.metadata as Prisma.InputJsonValue,
      },
    })

    return this.toDto(event)
  }
}
