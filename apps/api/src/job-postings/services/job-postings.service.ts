import { Inject, Injectable, NotFoundException } from "@nestjs/common"
import { EventEmitter2 } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  JobPostingChangedEvent,
  JobPostingChangeType,
} from "../../common/cache/events/public-cache.events"
import { PublicCacheService } from "../../common/cache/services/public-cache.service"
import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { CreateJobPostingDto } from "../dtos/create-job-posting.dto"
import { JobPostingQueryDto } from "../dtos/job-posting-query.dto"
import {
  JobPostingDto,
  JobPostingSummaryDto,
  JobPostingWithDetailsDto,
  PublicJobPostingDto,
} from "../dtos/job-posting.dto"
import { UpdateJobPostingDto } from "../dtos/update-job-posting.dto"
import { JobPostingsRepository } from "../repositories/job-postings.repository"
import { JobPostingEventsService } from "./job-posting-events.service"
import { JobPostingVersionsService } from "./job-posting-versions.service"

@Injectable()
export class JobPostingsService {
  constructor(
    @Inject(getLoggerToken(JobPostingsService.name))
    private readonly logger: CrocovaLogger,
    private readonly jobPostingsRepository: JobPostingsRepository,
    private readonly eventsService: JobPostingEventsService,
    private readonly eventEmitter: EventEmitter2,
    private readonly publicCacheService: PublicCacheService,
    private readonly versionsService: JobPostingVersionsService
  ) {}

  async create(
    organizationId: string,
    createdByUserId: string,
    data: CreateJobPostingDto
  ): Promise<JobPostingDto> {
    const jobPosting = await this.jobPostingsRepository.create({
      organizationId,
      title: data.title,
      description: data.description,
      departmentId: data.departmentId,
      internalNotes: data.internalNotes,
      fixedFields: data.fixedFields,
      fixedFieldsOrder: data.fixedFieldsOrder,
      customFields: data.customFields,
      previewLayout: data.previewLayout,
      fastTrack: data.fastTrack,
      createdById: createdByUserId,
      locations: data.locations,
    })

    // Create question group references if provided
    if (data.questionGroupReferences && data.questionGroupReferences.length > 0) {
      await this.jobPostingsRepository.replaceQuestionGroupReferences(
        jobPosting.id,
        data.questionGroupReferences
      )
    }

    await this.eventsService.logCreated(jobPosting.id, createdByUserId, {
      title: jobPosting.title,
    })

    this.logger.log("Job posting created", {
      jobPostingId: jobPosting.id,
      organizationId,
      title: jobPosting.title,
    })

    // Emit cache invalidation event
    await this.emitCacheInvalidation(jobPosting.id, organizationId, "create")

    return jobPosting
  }

  async findAll(
    organizationId: string,
    query: JobPostingQueryDto
  ): Promise<PaginatedResponseDto<JobPostingSummaryDto>> {
    const { data, total } = await this.jobPostingsRepository.findAll(organizationId, query)
    const page = query.page ?? 1
    const limit = query.limit ?? 20

    return PaginatedResponseDto.create(data, total, page, limit)
  }

  async findById(jobPostingId: string, organizationId: string): Promise<JobPostingWithDetailsDto> {
    const jobPosting = await this.jobPostingsRepository.findById(jobPostingId, organizationId)

    if (!jobPosting) {
      throw new NotFoundException("Job posting not found")
    }

    return jobPosting
  }

  async findPublicById(jobPostingId: string): Promise<PublicJobPostingDto> {
    return this.publicCacheService.getJobPosting(jobPostingId, async () => {
      const jobPosting = await this.jobPostingsRepository.findPublicById(jobPostingId)

      if (!jobPosting) {
        throw new NotFoundException("Job posting not found or not published")
      }

      return jobPosting
    })
  }

  async update(
    jobPostingId: string,
    organizationId: string,
    updatedByUserId: string,
    data: UpdateJobPostingDto
  ): Promise<JobPostingDto> {
    const existing = await this.jobPostingsRepository.findById(jobPostingId, organizationId)

    if (!existing) {
      throw new NotFoundException("Job posting not found")
    }

    const changedFields = Object.keys(data).filter(
      (key) => data[key as keyof UpdateJobPostingDto] !== undefined
    )

    // Check for status change
    const statusChanged = data.status && data.status !== existing.status

    // Determine change type for version history
    let changeType: "UPDATE" | "PUBLISH" | "CLOSE" | "DRAFT" = "UPDATE"
    if (statusChanged) {
      if (data.status === "PUBLISHED") changeType = "PUBLISH"
      else if (data.status === "CLOSED") changeType = "CLOSE"
      else if (data.status === "DRAFT") changeType = "DRAFT"
    }

    // Create version snapshot BEFORE making changes
    await this.versionsService.createVersion(
      jobPostingId,
      organizationId,
      changeType,
      updatedByUserId
    )

    // Handle locations update - replace all if provided
    if (data.locations !== undefined) {
      await this.jobPostingsRepository.replaceLocations(jobPostingId, data.locations)
    }

    // Handle question group references update - replace all if provided
    if (data.questionGroupReferences !== undefined) {
      await this.jobPostingsRepository.replaceQuestionGroupReferences(
        jobPostingId,
        data.questionGroupReferences
      )
    }

    const jobPosting = await this.jobPostingsRepository.update(jobPostingId, organizationId, {
      title: data.title,
      description: data.description,
      departmentId: data.departmentId,
      internalNotes: data.internalNotes,
      status: data.status,
      fixedFields: data.fixedFields,
      fixedFieldsOrder: data.fixedFieldsOrder,
      customFields: data.customFields,
      previewLayout: data.previewLayout,
      fastTrack: data.fastTrack,
      updatedById: updatedByUserId,
    })

    if (!jobPosting) {
      throw new NotFoundException("Job posting not found")
    }

    if (statusChanged) {
      await this.eventsService.logStatusChanged(
        jobPostingId,
        updatedByUserId,
        existing.status,
        data.status!
      )
      this.logger.log("Job posting status changed", {
        jobPostingId,
        oldStatus: existing.status,
        newStatus: data.status,
      })
      // Emit cache invalidation event for status change
      await this.emitCacheInvalidation(
        jobPostingId,
        organizationId,
        "status_change",
        existing.status,
        data.status
      )
    } else if (changedFields.length > 0) {
      await this.eventsService.logUpdated(jobPostingId, updatedByUserId, changedFields)
      this.logger.log("Job posting updated", { jobPostingId, changedFields })
      // Emit cache invalidation event for update
      await this.emitCacheInvalidation(jobPostingId, organizationId, "update")
    }

    return jobPosting
  }

  async delete(
    jobPostingId: string,
    organizationId: string,
    deletedByUserId: string
  ): Promise<{ success: boolean }> {
    const jobPosting = await this.jobPostingsRepository.findById(jobPostingId, organizationId)

    if (!jobPosting) {
      throw new NotFoundException("Job posting not found")
    }

    const deleted = await this.jobPostingsRepository.softDelete(jobPostingId, organizationId)

    if (!deleted) {
      throw new NotFoundException("Job posting not found")
    }

    await this.eventsService.logDeleted(jobPostingId, deletedByUserId, {
      title: jobPosting.title,
    })

    this.logger.log("Job posting deleted", { jobPostingId, title: jobPosting.title })

    // Emit cache invalidation event
    await this.emitCacheInvalidation(jobPostingId, organizationId, "delete")

    return { success: true }
  }

  async getJobPostingOrganizationId(jobPostingId: string): Promise<string> {
    const organizationId = await this.jobPostingsRepository.getOrganizationId(jobPostingId)

    if (!organizationId) {
      throw new NotFoundException("Job posting not found")
    }

    return organizationId
  }

  private async emitCacheInvalidation(
    jobPostingId: string,
    organizationId: string,
    changeType: JobPostingChangeType,
    previousStatus?: string,
    newStatus?: string
  ): Promise<void> {
    const orgSlug = await this.jobPostingsRepository.getOrgSlug(organizationId)
    if (orgSlug) {
      this.eventEmitter.emit(
        JobPostingChangedEvent.eventName,
        new JobPostingChangedEvent(
          jobPostingId,
          organizationId,
          orgSlug,
          changeType,
          previousStatus,
          newStatus
        )
      )
    }
  }
}
