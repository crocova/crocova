import { Inject, Injectable } from "@nestjs/common"
import { JobPostingEventAction, JobPostingStatus } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { JobPostingEventDto } from "../dtos/job-posting-event.dto"
import { JobPostingEventsRepository } from "../repositories/job-posting-events.repository"

@Injectable()
export class JobPostingEventsService {
  constructor(
    @Inject(getLoggerToken(JobPostingEventsService.name))
    private readonly logger: CrocovaLogger,
    private readonly eventsRepository: JobPostingEventsRepository
  ) {}

  async logCreated(
    jobPostingId: string,
    userId: string,
    metadata?: { title: string }
  ): Promise<JobPostingEventDto> {
    this.logger.log("Job posting created", { jobPostingId, userId, title: metadata?.title })
    return this.eventsRepository.create({
      action: JobPostingEventAction.CREATED,
      jobPostingId,
      userId,
      metadata,
    })
  }

  async logUpdated(
    jobPostingId: string,
    userId: string,
    changedFields: string[]
  ): Promise<JobPostingEventDto> {
    this.logger.log("Job posting updated", { jobPostingId, userId, changedFields })
    return this.eventsRepository.create({
      action: JobPostingEventAction.UPDATED,
      jobPostingId,
      userId,
      metadata: { changedFields },
    })
  }

  async logStatusChanged(
    jobPostingId: string,
    userId: string,
    oldStatus: JobPostingStatus,
    newStatus: JobPostingStatus
  ): Promise<JobPostingEventDto> {
    // Use specific action for published/closed
    let action: JobPostingEventAction = JobPostingEventAction.STATUS_CHANGED
    if (newStatus === JobPostingStatus.PUBLISHED) {
      action = JobPostingEventAction.PUBLISHED
    } else if (newStatus === JobPostingStatus.CLOSED) {
      action = JobPostingEventAction.CLOSED
    }

    this.logger.log("Job posting status changed", { jobPostingId, userId, oldStatus, newStatus })
    return this.eventsRepository.create({
      action,
      jobPostingId,
      userId,
      metadata: { oldStatus, newStatus },
    })
  }

  async logDeleted(
    jobPostingId: string,
    userId: string,
    metadata?: { title: string }
  ): Promise<JobPostingEventDto> {
    this.logger.log("Job posting deleted", { jobPostingId, userId, title: metadata?.title })
    return this.eventsRepository.create({
      action: JobPostingEventAction.DELETED,
      jobPostingId,
      userId,
      metadata,
    })
  }
}
