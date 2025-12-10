import { Injectable } from "@nestjs/common"
import { JobPostingEventAction, JobPostingStatus } from "@prisma/client"

import { JobPostingEventDto } from "../dtos/job-posting-event.dto"
import { JobPostingEventsRepository } from "../repositories/job-posting-events.repository"

@Injectable()
export class JobPostingEventsService {
  constructor(private readonly eventsRepository: JobPostingEventsRepository) {}

  async logCreated(
    jobPostingId: string,
    userId: string,
    metadata?: { title: string }
  ): Promise<JobPostingEventDto> {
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
    return this.eventsRepository.create({
      action: JobPostingEventAction.DELETED,
      jobPostingId,
      userId,
      metadata,
    })
  }

  async logLocationAdded(
    jobPostingId: string,
    userId: string,
    locationData: { cityName?: string; countryName?: string; isRemote?: boolean }
  ): Promise<JobPostingEventDto> {
    return this.eventsRepository.create({
      action: JobPostingEventAction.LOCATION_ADDED,
      jobPostingId,
      userId,
      metadata: locationData,
    })
  }

  async logLocationRemoved(
    jobPostingId: string,
    userId: string,
    locationData: { cityName?: string; countryName?: string }
  ): Promise<JobPostingEventDto> {
    return this.eventsRepository.create({
      action: JobPostingEventAction.LOCATION_REMOVED,
      jobPostingId,
      userId,
      metadata: locationData,
    })
  }

  async getEvents(
    jobPostingId: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ data: JobPostingEventDto[]; total: number }> {
    return this.eventsRepository.findByJobPostingId(jobPostingId, options)
  }
}
