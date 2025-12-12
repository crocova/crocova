import { Injectable } from "@nestjs/common"
import { JourneyEventAction, JourneyStatus } from "@prisma/client"

import { JourneyEventDto } from "../dtos/journey-event.dto"
import { JourneyEventsRepository } from "../repositories/journey-events.repository"

@Injectable()
export class JourneyEventsService {
  constructor(private readonly eventsRepository: JourneyEventsRepository) {}

  // Journey lifecycle events
  async logCreated(
    journeyId: string,
    organizationId: string,
    userId: string,
    metadata?: { name: string }
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.JOURNEY_CREATED,
      journeyId,
      organizationId,
      userId,
      metadata,
    })
  }

  async logUpdated(
    journeyId: string,
    organizationId: string,
    userId: string,
    changedFields: string[]
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.JOURNEY_UPDATED,
      journeyId,
      organizationId,
      userId,
      metadata: { changedFields },
    })
  }

  async logStatusChanged(
    journeyId: string,
    organizationId: string,
    userId: string,
    oldStatus: JourneyStatus,
    newStatus: JourneyStatus
  ): Promise<JourneyEventDto> {
    // Use specific action based on new status
    let action: JourneyEventAction = JourneyEventAction.JOURNEY_UPDATED

    switch (newStatus) {
      case JourneyStatus.ACTIVE:
        action = JourneyEventAction.JOURNEY_ACTIVATED
        break
      case JourneyStatus.PAUSED:
        action = JourneyEventAction.JOURNEY_PAUSED
        break
      case JourneyStatus.ARCHIVED:
        action = JourneyEventAction.JOURNEY_ARCHIVED
        break
    }

    return this.eventsRepository.create({
      action,
      journeyId,
      organizationId,
      userId,
      metadata: { oldStatus, newStatus },
    })
  }

  async logActivated(
    journeyId: string,
    organizationId: string,
    userId: string
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.JOURNEY_ACTIVATED,
      journeyId,
      organizationId,
      userId,
    })
  }

  async logPaused(
    journeyId: string,
    organizationId: string,
    userId: string
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.JOURNEY_PAUSED,
      journeyId,
      organizationId,
      userId,
    })
  }

  async logArchived(
    journeyId: string,
    organizationId: string,
    userId: string
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.JOURNEY_ARCHIVED,
      journeyId,
      organizationId,
      userId,
    })
  }

  async logDeleted(
    journeyId: string,
    organizationId: string,
    userId: string,
    metadata?: { name: string }
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.JOURNEY_DELETED,
      journeyId,
      organizationId,
      userId,
      metadata,
    })
  }

  // Step management events
  async logStepAdded(
    journeyId: string,
    stepId: string,
    organizationId: string,
    userId: string,
    metadata?: { stepName: string; stepType: string }
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.STEP_ADDED,
      journeyId,
      stepId,
      organizationId,
      userId,
      metadata,
    })
  }

  async logStepUpdated(
    journeyId: string,
    stepId: string,
    organizationId: string,
    userId: string,
    changedFields: string[]
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.STEP_UPDATED,
      journeyId,
      stepId,
      organizationId,
      userId,
      metadata: { changedFields },
    })
  }

  async logStepRemoved(
    journeyId: string,
    stepId: string,
    organizationId: string,
    userId: string,
    metadata?: { stepName: string }
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.STEP_REMOVED,
      journeyId,
      stepId,
      organizationId,
      userId,
      metadata,
    })
  }

  async logStepReordered(
    journeyId: string,
    organizationId: string,
    userId: string,
    metadata?: { stepIds: string[] }
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.STEP_REORDERED,
      journeyId,
      organizationId,
      userId,
      metadata,
    })
  }

  // Notification management events
  async logNotificationAdded(
    journeyId: string,
    organizationId: string,
    userId: string,
    metadata?: { channel: string; stepId?: string }
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.NOTIFICATION_ADDED,
      journeyId,
      organizationId,
      userId,
      metadata,
    })
  }

  async logNotificationUpdated(
    journeyId: string,
    organizationId: string,
    userId: string,
    metadata?: { notificationId: string }
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.NOTIFICATION_UPDATED,
      journeyId,
      organizationId,
      userId,
      metadata,
    })
  }

  async logNotificationRemoved(
    journeyId: string,
    organizationId: string,
    userId: string,
    metadata?: { notificationId: string }
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.NOTIFICATION_REMOVED,
      journeyId,
      organizationId,
      userId,
      metadata,
    })
  }

  // Query methods
  async getEvents(
    journeyId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ data: JourneyEventDto[]; total: number }> {
    return this.eventsRepository.findByJourneyId(journeyId, options)
  }

  async getOrganizationEvents(
    organizationId: string,
    options?: { limit?: number; offset?: number; action?: JourneyEventAction }
  ): Promise<{ data: JourneyEventDto[]; total: number }> {
    return this.eventsRepository.findByOrganizationId(organizationId, options)
  }

  async getExecutionEvents(
    executionId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ data: JourneyEventDto[]; total: number }> {
    return this.eventsRepository.findByExecutionId(executionId, options)
  }
}
