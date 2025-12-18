import { Inject, Injectable } from "@nestjs/common"
import { EmailTemplateEventAction, EmailTemplateStatus } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { EmailTemplateEventDto } from "../dtos/email-template-event.dto"
import { EmailTemplateEventsRepository } from "../repositories/email-template-events.repository"

@Injectable()
export class EmailTemplateEventsService {
  constructor(
    @Inject(getLoggerToken(EmailTemplateEventsService.name))
    private readonly logger: CrocovaLogger,
    private readonly eventsRepository: EmailTemplateEventsRepository
  ) {}

  async logCreated(
    templateId: string,
    organizationId: string,
    userId: string,
    metadata?: { name: string }
  ): Promise<EmailTemplateEventDto> {
    this.logger.log("Email template created", {
      templateId,
      organizationId,
      userId,
      name: metadata?.name,
    })
    return this.eventsRepository.create({
      action: EmailTemplateEventAction.CREATED,
      templateId,
      organizationId,
      userId,
      metadata,
    })
  }

  async logUpdated(
    templateId: string,
    organizationId: string,
    userId: string,
    changedFields: string[]
  ): Promise<EmailTemplateEventDto> {
    this.logger.log("Email template updated", { templateId, organizationId, userId, changedFields })
    return this.eventsRepository.create({
      action: EmailTemplateEventAction.UPDATED,
      templateId,
      organizationId,
      userId,
      metadata: { changedFields },
    })
  }

  async logStatusChanged(
    templateId: string,
    organizationId: string,
    userId: string,
    oldStatus: EmailTemplateStatus,
    newStatus: EmailTemplateStatus
  ): Promise<EmailTemplateEventDto> {
    // Use specific action for published/archived/restored
    let action: EmailTemplateEventAction = EmailTemplateEventAction.STATUS_CHANGED
    if (newStatus === EmailTemplateStatus.PUBLISHED) {
      action = EmailTemplateEventAction.PUBLISHED
    } else if (newStatus === EmailTemplateStatus.ARCHIVED) {
      action = EmailTemplateEventAction.ARCHIVED
    } else if (
      oldStatus === EmailTemplateStatus.ARCHIVED &&
      newStatus === EmailTemplateStatus.DRAFT
    ) {
      action = EmailTemplateEventAction.RESTORED
    }

    this.logger.log("Email template status changed", {
      templateId,
      organizationId,
      userId,
      oldStatus,
      newStatus,
    })
    return this.eventsRepository.create({
      action,
      templateId,
      organizationId,
      userId,
      metadata: { oldStatus, newStatus },
    })
  }

  async logDeleted(
    templateId: string,
    organizationId: string,
    userId: string,
    metadata?: { name: string }
  ): Promise<EmailTemplateEventDto> {
    this.logger.log("Email template deleted", {
      templateId,
      organizationId,
      userId,
      name: metadata?.name,
    })
    return this.eventsRepository.create({
      action: EmailTemplateEventAction.DELETED,
      templateId,
      organizationId,
      userId,
      metadata,
    })
  }
}
