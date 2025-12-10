import { Injectable } from "@nestjs/common"
import { ApplicationEventAction, ApplicationStatus } from "@prisma/client"

import { ApplicationEventDto } from "../dtos/application-event.dto"
import { ApplicationEventsRepository } from "../repositories/application-events.repository"

@Injectable()
export class ApplicationEventsService {
  constructor(private readonly eventsRepository: ApplicationEventsRepository) {}

  async logCreated(
    applicationId: string,
    metadata?: { applicantEmail: string; jobPostingTitle: string }
  ): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.APPLICATION_CREATED,
      applicationId,
      metadata,
    })
  }

  async logUpdated(
    applicationId: string,
    userId: string,
    changedFields: string[]
  ): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.APPLICATION_UPDATED,
      applicationId,
      userId,
      metadata: { changedFields },
    })
  }

  async logStatusChanged(
    applicationId: string,
    userId: string,
    oldStatus: ApplicationStatus,
    newStatus: ApplicationStatus
  ): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.STATUS_CHANGED,
      applicationId,
      userId,
      metadata: { oldStatus, newStatus },
    })
  }

  async logNoteAdded(
    applicationId: string,
    userId: string,
    noteExcerpt?: string
  ): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.NOTE_ADDED,
      applicationId,
      userId,
      metadata: { noteExcerpt },
    })
  }

  async logResumeUploaded(
    applicationId: string,
    userId: string,
    fileName: string
  ): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.RESUME_UPLOADED,
      applicationId,
      userId,
      metadata: { fileName },
    })
  }

  async logDocumentAdded(
    applicationId: string,
    userId: string,
    documentType: string,
    fileName: string
  ): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.DOCUMENT_ADDED,
      applicationId,
      userId,
      metadata: { documentType, fileName },
    })
  }

  async logInterviewScheduled(
    applicationId: string,
    userId: string,
    metadata: { scheduledAt: Date; interviewType?: string; interviewerIds?: string[] }
  ): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.INTERVIEW_SCHEDULED,
      applicationId,
      userId,
      metadata: {
        scheduledAt: metadata.scheduledAt.toISOString(),
        interviewType: metadata.interviewType,
        interviewerIds: metadata.interviewerIds,
      },
    })
  }

  async logOfferSent(
    applicationId: string,
    userId: string,
    metadata?: { salary?: string; benefits?: string }
  ): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.OFFER_SENT,
      applicationId,
      userId,
      metadata,
    })
  }

  async logOfferAccepted(applicationId: string, userId: string): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.OFFER_ACCEPTED,
      applicationId,
      userId,
    })
  }

  async logOfferDeclined(
    applicationId: string,
    userId: string,
    reason?: string
  ): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.OFFER_DECLINED,
      applicationId,
      userId,
      metadata: reason ? { reason } : undefined,
    })
  }

  async logWithdrawn(applicationId: string, reason?: string): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.APPLICATION_WITHDRAWN,
      applicationId,
      metadata: reason ? { reason } : undefined,
    })
  }

  async getEvents(
    applicationId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ data: ApplicationEventDto[]; total: number }> {
    return this.eventsRepository.findByApplicationId(applicationId, options)
  }
}
