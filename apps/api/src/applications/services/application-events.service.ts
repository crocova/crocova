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

  async logWithdrawn(applicationId: string, reason?: string): Promise<ApplicationEventDto> {
    return this.eventsRepository.create({
      action: ApplicationEventAction.APPLICATION_WITHDRAWN,
      applicationId,
      metadata: reason ? { reason } : undefined,
    })
  }

}
