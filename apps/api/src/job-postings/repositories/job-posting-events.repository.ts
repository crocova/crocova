import { Injectable } from "@nestjs/common"
import { JobPostingEventAction, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { JobPostingEventDto } from "../dtos/job-posting-event.dto"

@Injectable()
export class JobPostingEventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(event: {
    id: string
    action: JobPostingEventAction
    jobPostingId: string
    userId: string | null
    metadata: unknown
    createdAt: Date
    user?: { id: string; name: string | null; email: string; image: string | null } | null
  }): JobPostingEventDto {
    return plainToInstance(
      JobPostingEventDto,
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
    action: JobPostingEventAction
    jobPostingId: string
    userId?: string
    metadata?: Record<string, unknown>
  }): Promise<JobPostingEventDto> {
    const event = await this.prisma.jobPostingEvent.create({
      data: {
        action: data.action,
        jobPostingId: data.jobPostingId,
        userId: data.userId,
        metadata: data.metadata as Prisma.InputJsonValue,
      },
    })

    return this.toDto(event)
  }

  async findByJobPostingId(
    jobPostingId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ data: JobPostingEventDto[]; total: number }> {
    const [events, total] = await Promise.all([
      this.prisma.jobPostingEvent.findMany({
        where: { jobPostingId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: options?.limit,
        skip: options?.offset,
      }),
      this.prisma.jobPostingEvent.count({ where: { jobPostingId } }),
    ])

    return {
      data: events.map((e) =>
        this.toDto({
          ...e,
          user: e.user || null,
        })
      ),
      total,
    }
  }
}
