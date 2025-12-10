import { Injectable } from "@nestjs/common"
import { EmailTemplateEventAction, EmailTemplateStatus } from "@prisma/client"

import { EmailTemplateEventDto } from "../dtos/email-template-event.dto"
import { EmailTemplateEventsRepository } from "../repositories/email-template-events.repository"

@Injectable()
export class EmailTemplateEventsService {
  constructor(private readonly eventsRepository: EmailTemplateEventsRepository) {}

  async logCreated(
    templateId: string,
    organizationId: string,
    userId: string,
    metadata?: { name: string }
  ): Promise<EmailTemplateEventDto> {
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
    return this.eventsRepository.create({
      action: EmailTemplateEventAction.DELETED,
      templateId,
      organizationId,
      userId,
      metadata,
    })
  }

  async logSent(
    templateId: string,
    organizationId: string,
    userId: string,
    metadata?: { recipientEmail: string; applicationId?: string }
  ): Promise<EmailTemplateEventDto> {
    return this.eventsRepository.create({
      action: EmailTemplateEventAction.SENT,
      templateId,
      organizationId,
      userId,
      metadata,
    })
  }

  async getEvents(
    templateId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ data: EmailTemplateEventDto[]; total: number }> {
    return this.eventsRepository.findByTemplateId(templateId, options)
  }

  async getOrganizationEvents(
    organizationId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ data: EmailTemplateEventDto[]; total: number }> {
    return this.eventsRepository.findByOrganizationId(organizationId, options)
  }
}
