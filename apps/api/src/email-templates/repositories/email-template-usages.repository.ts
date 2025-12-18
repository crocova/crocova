import { Injectable } from "@nestjs/common"
import { Prisma } from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"

@Injectable()
export class EmailTemplateUsagesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    templateId: string
    organizationId: string
    applicationId?: string
    recipientEmail: string
    recipientName?: string
    renderedSubject: string
    renderedBody: string
    sentById: string
    metadata?: Record<string, unknown>
  }): Promise<void> {
    await this.prisma.emailTemplateUsage.create({
      data: {
        templateId: data.templateId,
        organizationId: data.organizationId,
        applicationId: data.applicationId,
        recipientEmail: data.recipientEmail,
        recipientName: data.recipientName,
        renderedSubject: data.renderedSubject,
        renderedBody: data.renderedBody,
        sentById: data.sentById,
        metadata: data.metadata as Prisma.InputJsonValue,
      },
    })
  }
}
