import { Injectable } from "@nestjs/common"
import { EmailTemplateEventAction, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { EmailTemplateEventDto } from "../dtos/email-template-event.dto"

@Injectable()
export class EmailTemplateEventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(event: {
    id: string
    action: EmailTemplateEventAction
    templateId: string
    organizationId: string
    userId: string
    metadata: unknown
    createdAt: Date
    user?: { id: string; name: string | null; email: string; image: string | null } | null
  }): EmailTemplateEventDto {
    return plainToInstance(
      EmailTemplateEventDto,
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
    action: EmailTemplateEventAction
    templateId: string
    organizationId: string
    userId: string
    metadata?: Record<string, unknown>
  }): Promise<EmailTemplateEventDto> {
    const event = await this.prisma.emailTemplateEvent.create({
      data: {
        action: data.action,
        templateId: data.templateId,
        organizationId: data.organizationId,
        userId: data.userId,
        metadata: data.metadata as Prisma.InputJsonValue,
      },
    })

    return this.toDto(event)
  }

  async findByTemplateId(
    templateId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ data: EmailTemplateEventDto[]; total: number }> {
    const [events, total] = await Promise.all([
      this.prisma.emailTemplateEvent.findMany({
        where: { templateId, deletedAt: null },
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
      this.prisma.emailTemplateEvent.count({ where: { templateId, deletedAt: null } }),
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

  async findByOrganizationId(
    organizationId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ data: EmailTemplateEventDto[]; total: number }> {
    const [events, total] = await Promise.all([
      this.prisma.emailTemplateEvent.findMany({
        where: { organizationId, deletedAt: null },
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
      this.prisma.emailTemplateEvent.count({ where: { organizationId, deletedAt: null } }),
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
