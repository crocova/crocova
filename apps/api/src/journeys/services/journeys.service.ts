import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common"
import { JourneyStatus, JourneyStepType, JourneyTriggerType } from "@prisma/client"

import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { CreateJourneyDto } from "../dtos/create-journey.dto"
import { JourneyEventDto } from "../dtos/journey-event.dto"
import { JourneyQueryDto } from "../dtos/journey-query.dto"
import { JourneyStepDto, JourneyStepWithNotificationsDto } from "../dtos/journey-step.dto"
import { JourneyDto, JourneySummaryDto, JourneyWithDetailsDto } from "../dtos/journey.dto"
import {
  AddJourneyStepDto,
  UpdateJourneyDto,
  UpdateJourneyStepDto,
} from "../dtos/update-journey.dto"
import { JourneysRepository } from "../repositories/journeys.repository"
import { JourneyEventsService } from "./journey-events.service"

@Injectable()
export class JourneysService {
  private readonly logger = new Logger(JourneysService.name)

  constructor(
    private readonly journeysRepository: JourneysRepository,
    private readonly eventsService: JourneyEventsService
  ) {}

  // CRUD Operations
  async create(
    organizationId: string,
    createdByUserId: string,
    data: CreateJourneyDto
  ): Promise<JourneyDto> {
    // Check if journey name already exists in this org
    const existing = await this.journeysRepository.findByName(organizationId, data.name)
    if (existing) {
      throw new BadRequestException("A journey with this name already exists")
    }

    // Validate trigger config based on trigger type
    this.validateTriggerConfig(data.triggerType, data.triggerConfig)

    // Validate step configs
    if (data.steps) {
      for (const step of data.steps) {
        this.validateStepConfig(step.type, step.config)
      }
    }

    const journey = await this.journeysRepository.create({
      organizationId,
      name: data.name,
      description: data.description,
      triggerType: data.triggerType,
      triggerConfig: data.triggerConfig,
      createdById: createdByUserId,
      steps: data.steps,
      triggerNotifications: data.triggerNotifications,
      jobPostingIds: data.jobPostingIds,
    })

    await this.eventsService.logCreated(journey.id, organizationId, createdByUserId, {
      name: journey.name,
    })

    return journey
  }

  async findAll(
    organizationId: string,
    query: JourneyQueryDto
  ): Promise<PaginatedResponseDto<JourneySummaryDto>> {
    const { data, total } = await this.journeysRepository.findAll(organizationId, query)
    const page = query.page ?? 1
    const limit = query.limit ?? 20

    return PaginatedResponseDto.create(data, total, page, limit)
  }

  async findById(journeyId: string, organizationId: string): Promise<JourneyWithDetailsDto> {
    const journey = await this.journeysRepository.findById(journeyId)

    if (!journey) {
      throw new NotFoundException("Journey not found")
    }

    // Verify the journey belongs to the specified organization
    if (journey.organizationId !== organizationId) {
      throw new ForbiddenException("Journey does not belong to this organization")
    }

    return journey
  }

  async update(
    journeyId: string,
    organizationId: string,
    updatedByUserId: string,
    data: UpdateJourneyDto
  ): Promise<JourneyDto> {
    const journey = await this.journeysRepository.findById(journeyId)

    if (!journey) {
      throw new NotFoundException("Journey not found")
    }

    if (journey.organizationId !== organizationId) {
      throw new ForbiddenException("Journey does not belong to this organization")
    }

    // Check if trying to modify archived journey
    if (journey.status === JourneyStatus.ARCHIVED) {
      throw new BadRequestException("Cannot modify an archived journey")
    }

    // Check for name uniqueness if name is being changed
    if (data.name && data.name !== journey.name) {
      const existing = await this.journeysRepository.findByName(organizationId, data.name)
      if (existing) {
        throw new BadRequestException("A journey with this name already exists")
      }
    }

    // Validate trigger config if being changed
    if (data.triggerType !== undefined || data.triggerConfig !== undefined) {
      const triggerType = data.triggerType ?? journey.triggerType
      const triggerConfig = data.triggerConfig ?? journey.triggerConfig
      this.validateTriggerConfig(triggerType, triggerConfig)
    }

    const updated = await this.journeysRepository.update(
      journeyId,
      {
        name: data.name,
        description: data.description,
        triggerType: data.triggerType,
        triggerConfig: data.triggerConfig,
      },
      updatedByUserId
    )

    // Sync job postings if provided
    if (data.jobPostingIds !== undefined) {
      await this.journeysRepository.syncJobPostings(journeyId, data.jobPostingIds)
    }

    // Log the update
    const changedFields = Object.keys(data).filter(
      (key) => data[key as keyof UpdateJourneyDto] !== undefined
    )
    if (changedFields.length > 0) {
      await this.eventsService.logUpdated(journeyId, organizationId, updatedByUserId, changedFields)
    }

    return updated
  }

  async delete(
    journeyId: string,
    organizationId: string,
    deletedByUserId: string
  ): Promise<{ success: boolean }> {
    const journey = await this.journeysRepository.findById(journeyId)

    if (!journey) {
      throw new NotFoundException("Journey not found")
    }

    if (journey.organizationId !== organizationId) {
      throw new ForbiddenException("Journey does not belong to this organization")
    }

    // Check for active executions
    const hasActive = await this.journeysRepository.hasActiveExecutions(journeyId)
    if (hasActive) {
      throw new BadRequestException(
        "Cannot delete journey with active executions. Pause or cancel them first."
      )
    }

    await this.journeysRepository.softDelete(journeyId)

    await this.eventsService.logDeleted(journeyId, organizationId, deletedByUserId, {
      name: journey.name,
    })

    return { success: true }
  }

  // Status management
  async activate(journeyId: string, organizationId: string, userId: string): Promise<JourneyDto> {
    const journey = await this.findById(journeyId, organizationId)

    if (journey.status === JourneyStatus.ARCHIVED) {
      throw new BadRequestException("Cannot activate an archived journey. Restore it first.")
    }

    if (journey.status === JourneyStatus.ACTIVE) {
      throw new BadRequestException("Journey is already active")
    }

    // Validate journey has steps
    if (!journey.steps || journey.steps.length === 0) {
      throw new BadRequestException("Cannot activate a journey without steps")
    }

    const updated = await this.journeysRepository.updateStatus(
      journeyId,
      JourneyStatus.ACTIVE,
      userId
    )

    await this.eventsService.logActivated(journeyId, organizationId, userId)

    return updated
  }

  async pause(journeyId: string, organizationId: string, userId: string): Promise<JourneyDto> {
    const journey = await this.findById(journeyId, organizationId)

    if (journey.status !== JourneyStatus.ACTIVE) {
      throw new BadRequestException("Can only pause an active journey")
    }

    const updated = await this.journeysRepository.updateStatus(
      journeyId,
      JourneyStatus.PAUSED,
      userId
    )

    await this.eventsService.logPaused(journeyId, organizationId, userId)

    return updated
  }

  async archive(journeyId: string, organizationId: string, userId: string): Promise<JourneyDto> {
    const journey = await this.findById(journeyId, organizationId)

    if (journey.status === JourneyStatus.ARCHIVED) {
      throw new BadRequestException("Journey is already archived")
    }

    // Check for active executions
    const hasActive = await this.journeysRepository.hasActiveExecutions(journeyId)
    if (hasActive) {
      throw new BadRequestException(
        "Cannot archive journey with active executions. Pause or cancel them first."
      )
    }

    const updated = await this.journeysRepository.updateStatus(
      journeyId,
      JourneyStatus.ARCHIVED,
      userId
    )

    await this.eventsService.logArchived(journeyId, organizationId, userId)

    return updated
  }

  async restore(journeyId: string, organizationId: string, userId: string): Promise<JourneyDto> {
    const journey = await this.findById(journeyId, organizationId)

    if (journey.status !== JourneyStatus.ARCHIVED) {
      throw new BadRequestException("Can only restore an archived journey")
    }

    const updated = await this.journeysRepository.updateStatus(
      journeyId,
      JourneyStatus.DRAFT,
      userId
    )

    await this.eventsService.logStatusChanged(
      journeyId,
      organizationId,
      userId,
      JourneyStatus.ARCHIVED,
      JourneyStatus.DRAFT
    )

    return updated
  }

  async duplicate(journeyId: string, organizationId: string, userId: string): Promise<JourneyDto> {
    // Verify access to original journey
    await this.findById(journeyId, organizationId)

    const duplicated = await this.journeysRepository.duplicate(journeyId, userId)

    await this.eventsService.logCreated(duplicated.id, organizationId, userId, {
      name: duplicated.name,
    })

    return duplicated
  }

  // Step management
  async addStep(
    journeyId: string,
    organizationId: string,
    userId: string,
    data: AddJourneyStepDto
  ): Promise<JourneyStepWithNotificationsDto> {
    const journey = await this.findById(journeyId, organizationId)

    if (journey.status === JourneyStatus.ARCHIVED) {
      throw new BadRequestException("Cannot modify an archived journey")
    }

    // Validate step config
    this.validateStepConfig(data.type, data.config)

    const step = await this.journeysRepository.addStep(journeyId, {
      name: data.name,
      type: data.type,
      isEnabled: data.isEnabled,
      config: data.config,
      timeoutSeconds: data.timeoutSeconds,
      maxRetries: data.maxRetries,
      retryDelayMs: data.retryDelayMs,
      afterStepId: data.afterStepId,
      notifications: data.notifications,
    })

    await this.eventsService.logStepAdded(journeyId, step.id, organizationId, userId, {
      stepName: step.name,
      stepType: step.type,
    })

    return step
  }

  async updateStep(
    journeyId: string,
    stepId: string,
    organizationId: string,
    userId: string,
    data: UpdateJourneyStepDto
  ): Promise<JourneyStepDto> {
    const journey = await this.findById(journeyId, organizationId)

    if (journey.status === JourneyStatus.ARCHIVED) {
      throw new BadRequestException("Cannot modify an archived journey")
    }

    // Verify step belongs to journey
    const stepJourneyId = await this.journeysRepository.getStepJourneyId(stepId)
    if (stepJourneyId !== journeyId) {
      throw new BadRequestException("Step does not belong to this journey")
    }

    // Validate step config if being changed
    if (data.config !== undefined && data.type !== undefined) {
      this.validateStepConfig(data.type, data.config)
    }

    const updated = await this.journeysRepository.updateStep(stepId, data)

    const changedFields = Object.keys(data).filter(
      (key) => data[key as keyof UpdateJourneyStepDto] !== undefined
    )
    if (changedFields.length > 0) {
      await this.eventsService.logStepUpdated(
        journeyId,
        stepId,
        organizationId,
        userId,
        changedFields
      )
    }

    return updated
  }

  async deleteStep(
    journeyId: string,
    stepId: string,
    organizationId: string,
    userId: string
  ): Promise<{ success: boolean }> {
    const journey = await this.findById(journeyId, organizationId)

    if (journey.status === JourneyStatus.ARCHIVED) {
      throw new BadRequestException("Cannot modify an archived journey")
    }

    // Verify step belongs to journey
    const stepJourneyId = await this.journeysRepository.getStepJourneyId(stepId)
    if (stepJourneyId !== journeyId) {
      throw new BadRequestException("Step does not belong to this journey")
    }

    // Find step name for logging
    const step = journey.steps.find((s) => s.id === stepId)

    await this.journeysRepository.deleteStep(stepId)

    await this.eventsService.logStepRemoved(journeyId, stepId, organizationId, userId, {
      stepName: step?.name ?? "Unknown",
    })

    return { success: true }
  }

  async reorderSteps(
    journeyId: string,
    organizationId: string,
    userId: string,
    stepIds: string[]
  ): Promise<{ success: boolean }> {
    const journey = await this.findById(journeyId, organizationId)

    if (journey.status === JourneyStatus.ARCHIVED) {
      throw new BadRequestException("Cannot modify an archived journey")
    }

    // Verify all step IDs belong to this journey
    const existingStepIds = new Set(journey.steps.map((s) => s.id))
    for (const stepId of stepIds) {
      if (!existingStepIds.has(stepId)) {
        throw new BadRequestException(`Step ${stepId} does not belong to this journey`)
      }
    }

    await this.journeysRepository.reorderSteps(journeyId, stepIds)

    await this.eventsService.logStepReordered(journeyId, organizationId, userId, { stepIds })

    return { success: true }
  }

  // Events
  async getEvents(
    journeyId: string,
    organizationId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ data: JourneyEventDto[]; total: number }> {
    // Verify access
    await this.findById(journeyId, organizationId)

    return this.eventsService.getEvents(journeyId, options)
  }

  // Helper to get organization ID
  async getJourneyOrganizationId(journeyId: string): Promise<string> {
    const organizationId = await this.journeysRepository.getOrganizationId(journeyId)

    if (!organizationId) {
      throw new NotFoundException("Journey not found")
    }

    return organizationId
  }

  // Validation helpers
  private validateTriggerConfig(type: JourneyTriggerType, _config?: Record<string, unknown>): void {
    // Add validation based on trigger type if needed
    switch (type) {
      case JourneyTriggerType.APPLICATION_RECEIVED:
        // Config can have: { allJobPostings?: boolean }
        break
      case JourneyTriggerType.APPLICATION_STATUS_CHANGED:
        // Config can have: { statusFrom?: string, statusTo?: string }
        break
      case JourneyTriggerType.MANUAL:
        // No config needed
        break
      default:
        throw new BadRequestException(`Invalid trigger type: ${type}`)
    }
  }

  private validateStepConfig(type: JourneyStepType, _config?: Record<string, unknown>): void {
    // Add validation based on step type if needed
    switch (type) {
      case JourneyStepType.ANALYZE_CV:
        // Config can have: { scoreThreshold?: number, criteria?: string[] }
        break
      case JourneyStepType.AI_SCREEN_CALL:
        // Config can have: { duration?: number, questions?: string[], language?: string }
        break
      case JourneyStepType.AI_SCREEN_VIDEO:
        // Config can have: { duration?: number, questions?: string[], recordVideo?: boolean }
        break
      case JourneyStepType.HIRING_MANAGER_SCREEN:
        // Config can have: { hiringManagerId?: string, duration?: number, meetingType?: string }
        break
      case JourneyStepType.END:
        // No config needed
        break
      default:
        throw new BadRequestException(`Invalid step type: ${type}`)
    }
  }
}
