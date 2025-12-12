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

  // Execution lifecycle events
  async logExecutionStarted(
    journeyId: string,
    executionId: string,
    organizationId: string,
    triggeredById?: string
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.EXECUTION_STARTED,
      journeyId,
      executionId,
      organizationId,
      userId: triggeredById,
      metadata: { triggeredAt: new Date().toISOString() },
    })
  }

  async logExecutionCompleted(
    journeyId: string,
    executionId: string,
    organizationId: string
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.EXECUTION_COMPLETED,
      journeyId,
      executionId,
      organizationId,
      metadata: { completedAt: new Date().toISOString() },
    })
  }

  async logExecutionFailed(
    journeyId: string,
    executionId: string,
    organizationId: string,
    error: string,
    errorCode: string
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.EXECUTION_FAILED,
      journeyId,
      executionId,
      organizationId,
      metadata: { error, errorCode, failedAt: new Date().toISOString() },
    })
  }

  async logExecutionCancelled(
    journeyId: string,
    executionId: string,
    organizationId: string,
    cancelledById?: string,
    reason?: string
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.EXECUTION_CANCELLED,
      journeyId,
      executionId,
      organizationId,
      userId: cancelledById,
      metadata: { reason, cancelledAt: new Date().toISOString() },
    })
  }

  // Step execution events
  async logStepExecutionStarted(
    journeyId: string,
    executionId: string,
    stepId: string,
    organizationId: string
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.STEP_EXECUTION_STARTED,
      journeyId,
      executionId,
      stepId,
      organizationId,
      metadata: { startedAt: new Date().toISOString() },
    })
  }

  async logStepExecutionCompleted(
    journeyId: string,
    executionId: string,
    stepId: string,
    organizationId: string,
    durationMs: number
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.STEP_EXECUTION_COMPLETED,
      journeyId,
      executionId,
      stepId,
      organizationId,
      metadata: { durationMs, completedAt: new Date().toISOString() },
    })
  }

  async logStepExecutionFailed(
    journeyId: string,
    executionId: string,
    stepId: string,
    organizationId: string,
    error: string,
    errorCode: string,
    willRetry: boolean
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.STEP_EXECUTION_FAILED,
      journeyId,
      executionId,
      stepId,
      organizationId,
      metadata: { error, errorCode, willRetry, failedAt: new Date().toISOString() },
    })
  }

  async logStepExecutionRetried(
    journeyId: string,
    executionId: string,
    stepId: string,
    organizationId: string,
    retryAttempt: number
  ): Promise<JourneyEventDto> {
    return this.eventsRepository.create({
      action: JourneyEventAction.STEP_EXECUTION_RETRIED,
      journeyId,
      executionId,
      stepId,
      organizationId,
      metadata: { retryAttempt, retriedAt: new Date().toISOString() },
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
