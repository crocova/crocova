import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { JourneyStatus, JourneyStepType, JourneyTriggerType } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { CreateJourneyDto } from "../dtos/create-journey.dto"
import { JourneyQueryDto } from "../dtos/journey-query.dto"
import { JourneyDto, JourneySummaryDto, JourneyWithDetailsDto } from "../dtos/journey.dto"
import { UpdateJourneyDto } from "../dtos/update-journey.dto"
import { JourneysRepository } from "../repositories/journeys.repository"

@Injectable()
export class JourneysService {
  constructor(
    @Inject(getLoggerToken(JourneysService.name))
    private readonly logger: CrocovaLogger,
    private readonly journeysRepository: JourneysRepository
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

    // Validate job postings are not already linked to another journey
    if (data.jobPostingIds && data.jobPostingIds.length > 0) {
      await this.validateJobPostingsNotLinked(data.jobPostingIds)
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

    this.logger.log("Journey created", {
      journeyId: journey.id,
      organizationId,
      name: journey.name,
    })
    return journey
  }

  async findAll(
    organizationId: string,
    query: JourneyQueryDto
  ): Promise<PaginatedResponseDto<JourneySummaryDto>> {
    const { data, total, unfilteredTotal } = await this.journeysRepository.findAll(
      organizationId,
      query
    )
    const page = query.page ?? 1
    const limit = query.limit ?? 20

    return PaginatedResponseDto.create(data, total, page, limit, unfilteredTotal)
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

    // Validate step configs if being changed
    if (data.steps) {
      for (const step of data.steps) {
        if (step.type) {
          this.validateStepConfig(step.type, step.config)
        }
      }
    }

    // Prevent removing all steps from an active journey
    if (
      data.steps !== undefined &&
      data.steps.length === 0 &&
      journey.status === JourneyStatus.ACTIVE
    ) {
      throw new BadRequestException(
        "Cannot remove all steps from an active journey. Pause it first."
      )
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
      // Validate job postings are not already linked to another journey
      if (data.jobPostingIds.length > 0) {
        await this.validateJobPostingsNotLinked(data.jobPostingIds, journeyId)
      }
      await this.journeysRepository.syncJobPostings(journeyId, data.jobPostingIds)
    }

    // Sync steps if provided
    if (data.steps !== undefined) {
      await this.journeysRepository.syncSteps(journeyId, data.steps)
      this.logger.log("Journey steps synced", { journeyId, stepCount: data.steps.length })
    }

    // Sync trigger notifications if provided
    if (data.triggerNotifications !== undefined) {
      await this.journeysRepository.syncTriggerNotifications(journeyId, data.triggerNotifications)
      this.logger.log("Journey trigger notifications synced", {
        journeyId,
        notificationCount: data.triggerNotifications.length,
      })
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

    await this.journeysRepository.softDelete(journeyId, deletedByUserId)

    this.logger.log("Journey deleted", { journeyId })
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

    this.logger.log("Journey activated", { journeyId })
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

    this.logger.log("Journey paused", { journeyId })
    return updated
  }

  async archive(journeyId: string, organizationId: string, userId: string): Promise<JourneyDto> {
    const journey = await this.findById(journeyId, organizationId)

    if (journey.status === JourneyStatus.ARCHIVED) {
      throw new BadRequestException("Journey is already archived")
    }

    if (journey.status === JourneyStatus.ACTIVE) {
      throw new BadRequestException("Cannot archive an active journey. Pause it first.")
    }

    const updated = await this.journeysRepository.updateStatus(
      journeyId,
      JourneyStatus.ARCHIVED,
      userId
    )

    this.logger.log("Journey archived", { journeyId })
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

    this.logger.log("Journey restored", { journeyId })
    return updated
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
      case JourneyStepType.APPLICATION_RECEIVED:
        // This type is reserved for the trigger step (step 0), auto-created by the system
        throw new BadRequestException(
          "APPLICATION_RECEIVED step type is reserved for the trigger step and cannot be created manually"
        )
      case JourneyStepType.ANALYZE_CV:
        // Config can have: { criteria?: CriterionConfig[], templateId?: string, showPromptInResults?: boolean, language?: string }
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

  /**
   * Validates that the given job postings are not already linked to another journey.
   * Each job posting can only be associated with one journey at a time.
   */
  private async validateJobPostingsNotLinked(
    jobPostingIds: string[],
    excludeJourneyId?: string
  ): Promise<void> {
    if (jobPostingIds.length === 0) return

    const existingLinks = await this.journeysRepository.findExistingJobPostingLinks(
      jobPostingIds,
      excludeJourneyId
    )

    if (existingLinks.length > 0) {
      const conflicts = existingLinks.map(
        (link) => `"${link.jobPostingTitle}" is already linked to journey "${link.journeyName}"`
      )
      throw new ConflictException(
        `Job posting(s) already linked to journeys: ${conflicts.join(", ")}`
      )
    }
  }
}
