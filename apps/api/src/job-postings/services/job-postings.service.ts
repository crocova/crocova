import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { JobPostingStatus } from "@prisma/client"

import { AddLocationDto } from "../dtos/add-location.dto"
import { CreateJobPostingDto } from "../dtos/create-job-posting.dto"
import {
  JobPostingDto,
  JobPostingLocationDto,
  JobPostingSummaryDto,
  JobPostingWithDetailsDto,
  PublicJobPostingDto,
} from "../dtos/job-posting.dto"
import { UpdateJobPostingDto } from "../dtos/update-job-posting.dto"
import { JobPostingsRepository } from "../repositories/job-postings.repository"
import { JobPostingEventsService } from "./job-posting-events.service"

@Injectable()
export class JobPostingsService {
  constructor(
    private readonly jobPostingsRepository: JobPostingsRepository,
    private readonly eventsService: JobPostingEventsService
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

    await this.eventsService.logCreated(jobPosting.id, createdByUserId, {
      title: jobPosting.title,
    })

    return jobPosting
  }

  async findAll(
    organizationId: string,
    options?: {
      status?: JobPostingStatus
      departmentId?: string
      limit?: number
      offset?: number
    }
  ): Promise<{ data: JobPostingSummaryDto[]; total: number }> {
    return this.jobPostingsRepository.findAll(organizationId, options)
  }

  async findById(jobPostingId: string, organizationId: string): Promise<JobPostingWithDetailsDto> {
    const jobPosting = await this.jobPostingsRepository.findById(jobPostingId, organizationId)

    if (!jobPosting) {
      throw new NotFoundException("Job posting not found")
    }

    return jobPosting
  }

  async findPublicById(jobPostingId: string): Promise<PublicJobPostingDto> {
    const jobPosting = await this.jobPostingsRepository.findPublicById(jobPostingId)

    if (!jobPosting) {
      throw new NotFoundException("Job posting not found or not published")
    }

    return jobPosting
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

    // Handle locations update - replace all if provided
    if (data.locations !== undefined) {
      await this.jobPostingsRepository.replaceLocations(jobPostingId, data.locations)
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
    } else if (changedFields.length > 0) {
      await this.eventsService.logUpdated(jobPostingId, updatedByUserId, changedFields)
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

    return { success: true }
  }

  async addLocation(
    jobPostingId: string,
    organizationId: string,
    userId: string,
    data: AddLocationDto
  ): Promise<JobPostingLocationDto> {
    const jobPosting = await this.jobPostingsRepository.findById(jobPostingId, organizationId)

    if (!jobPosting) {
      throw new NotFoundException("Job posting not found")
    }

    const existingLocation = await this.jobPostingsRepository.findLocation(jobPostingId, {
      cityId: data.cityId,
      countryId: data.countryId,
      isRemote: data.isRemote ?? false,
    })

    if (existingLocation) {
      throw new ConflictException(
        "A location with the same country, city, and remote status already exists"
      )
    }

    const location = await this.jobPostingsRepository.addLocation(jobPostingId, {
      cityId: data.cityId,
      countryId: data.countryId,
      isRemote: data.isRemote,
    })

    await this.eventsService.logLocationAdded(jobPostingId, userId, {
      cityName: location.cityName ?? undefined,
      countryName: location.countryName ?? undefined,
      isRemote: location.isRemote,
    })

    return location
  }

  async removeLocation(
    jobPostingId: string,
    organizationId: string,
    locationId: string,
    userId: string
  ): Promise<{ success: boolean }> {
    const jobPosting = await this.jobPostingsRepository.findById(jobPostingId, organizationId)

    if (!jobPosting) {
      throw new NotFoundException("Job posting not found")
    }

    const belongs = await this.jobPostingsRepository.locationBelongsToJobPosting(
      locationId,
      jobPostingId
    )

    if (!belongs) {
      throw new NotFoundException("Location not found")
    }

    // Prevent removing the last location
    const locationCount = await this.jobPostingsRepository.getLocationCount(jobPostingId)
    if (locationCount <= 1) {
      throw new BadRequestException(
        "Cannot remove the last location. A job posting must have at least one location."
      )
    }

    const locationToRemove = jobPosting.locations.find((l) => l.id === locationId)

    await this.jobPostingsRepository.removeLocation(locationId)

    if (locationToRemove) {
      await this.eventsService.logLocationRemoved(jobPostingId, userId, {
        cityName: locationToRemove.cityName ?? undefined,
        countryName: locationToRemove.countryName ?? undefined,
      })
    }

    return { success: true }
  }

  async getJobPostingOrganizationId(jobPostingId: string): Promise<string> {
    const organizationId = await this.jobPostingsRepository.getOrganizationId(jobPostingId)

    if (!organizationId) {
      throw new NotFoundException("Job posting not found")
    }

    return organizationId
  }
}
