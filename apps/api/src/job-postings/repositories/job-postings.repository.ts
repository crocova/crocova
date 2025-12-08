import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import { JobPosting, JobPostingStatus, PreviewLayout, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { DepartmentDto } from "../../departments/dtos/department.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  JobPostingDto,
  JobPostingLocationDto,
  JobPostingSummaryDto,
  JobPostingWithDetailsDto,
  PublicJobPostingDto,
} from "../dtos/job-posting.dto"

type JobPostingWithRelations = JobPosting & {
  organization?: { name: string; logo: string | null; defaultLocale: string }
  department?: { id: string; name: string; description: string | null } | null
  locations?: {
    id: string
    cityId: number | null
    countryId: number
    isRemote: boolean
    city?: { id: number; name: string } | null
    country?: { id: number; name: string }
  }[]
  createdBy?: { id: string; name: string | null; email: string; image: string | null }
  updatedBy?: { id: string; name: string | null; email: string; image: string | null } | null
}

const userSelect = {
  id: true,
  name: true,
  email: true,
  image: true,
}

const locationInclude = {
  city: { select: { id: true, name: true } },
  country: { select: { id: true, name: true } },
}

@Injectable()
export class JobPostingsRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(jobPosting: JobPosting): JobPostingDto {
    return plainToInstance(
      JobPostingDto,
      {
        ...jobPosting,
        fixedFields: jobPosting.fixedFields as Record<string, unknown>,
        fixedFieldsOrder: jobPosting.fixedFieldsOrder as string[],
        customFields: jobPosting.customFields as unknown[],
      },
      { excludeExtraneousValues: true }
    )
  }

  private toLocationDto(location: JobPostingWithRelations["locations"][0]): JobPostingLocationDto {
    return plainToInstance(
      JobPostingLocationDto,
      {
        id: location.id,
        cityId: location.cityId,
        countryId: location.countryId,
        isRemote: location.isRemote,
        cityName: location.city?.name,
        countryName: location.country?.name,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toSummaryDto(jobPosting: JobPostingWithRelations): JobPostingSummaryDto {
    return plainToInstance(
      JobPostingSummaryDto,
      {
        id: jobPosting.id,
        organizationId: jobPosting.organizationId,
        title: jobPosting.title,
        status: jobPosting.status,
        department: jobPosting.department
          ? plainToInstance(DepartmentDto, jobPosting.department, { excludeExtraneousValues: true })
          : null,
        locations: (jobPosting.locations || []).map((l) => this.toLocationDto(l)),
        createdAt: jobPosting.createdAt,
        updatedAt: jobPosting.updatedAt,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithDetailsDto(jobPosting: JobPostingWithRelations): JobPostingWithDetailsDto {
    return plainToInstance(
      JobPostingWithDetailsDto,
      {
        ...jobPosting,
        fixedFields: jobPosting.fixedFields as Record<string, unknown>,
        fixedFieldsOrder: jobPosting.fixedFieldsOrder as string[],
        customFields: jobPosting.customFields as unknown[],
        department: jobPosting.department
          ? plainToInstance(DepartmentDto, jobPosting.department, { excludeExtraneousValues: true })
          : null,
        locations: (jobPosting.locations || []).map((l) => this.toLocationDto(l)),
        createdBy: jobPosting.createdBy
          ? plainToInstance(UserSummaryDto, jobPosting.createdBy, { excludeExtraneousValues: true })
          : undefined,
        updatedBy: jobPosting.updatedBy
          ? plainToInstance(UserSummaryDto, jobPosting.updatedBy, { excludeExtraneousValues: true })
          : null,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toPublicDto(jobPosting: JobPostingWithRelations): PublicJobPostingDto {
    return plainToInstance(
      PublicJobPostingDto,
      {
        id: jobPosting.id,
        title: jobPosting.title,
        description: jobPosting.description,
        departmentName: jobPosting.department?.name,
        organizationName: jobPosting.organization?.name,
        organizationLogo: jobPosting.organization?.logo,
        organizationDefaultLocale: jobPosting.organization?.defaultLocale ?? "en",
        locations: (jobPosting.locations || []).map((l) => this.toLocationDto(l)),
        fixedFields: jobPosting.fixedFields as Record<string, unknown>,
        fixedFieldsOrder: jobPosting.fixedFieldsOrder as string[],
        customFields: jobPosting.customFields as unknown[],
        previewLayout: jobPosting.previewLayout,
        fastTrack: jobPosting.fastTrack,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(
    jobPostingId: string,
    organizationId: string
  ): Promise<JobPostingWithDetailsDto | null> {
    const jobPosting = await this.prisma.jobPosting.findFirst({
      where: { id: jobPostingId, organizationId, deletedAt: null },
      include: {
        department: { select: { id: true, name: true, description: true } },
        locations: { where: { deletedAt: null }, include: locationInclude },
        createdBy: { select: userSelect },
        updatedBy: { select: userSelect },
      },
    })

    return jobPosting ? this.toWithDetailsDto(jobPosting) : null
  }

  async findPublicById(jobPostingId: string): Promise<PublicJobPostingDto | null> {
    const jobPosting = await this.prisma.jobPosting.findUnique({
      where: { id: jobPostingId, deletedAt: null, status: JobPostingStatus.PUBLISHED },
      include: {
        organization: { select: { name: true, logo: true, defaultLocale: true } },
        department: { select: { id: true, name: true, description: true } },
        locations: { where: { deletedAt: null }, include: locationInclude },
      },
    })

    return jobPosting ? this.toPublicDto(jobPosting) : null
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
    const where: Prisma.JobPostingWhereInput = {
      organizationId,
      deletedAt: null,
      ...(options?.status && { status: options.status }),
      ...(options?.departmentId && { departmentId: options.departmentId }),
    }

    const [jobPostings, total] = await Promise.all([
      this.prisma.jobPosting.findMany({
        where,
        include: {
          department: { select: { id: true, name: true, description: true } },
          locations: { where: { deletedAt: null }, include: locationInclude },
        },
        orderBy: { createdAt: "desc" },
        take: options?.limit,
        skip: options?.offset,
      }),
      this.prisma.jobPosting.count({ where }),
    ])

    return {
      data: jobPostings.map((jp) => this.toSummaryDto(jp)),
      total,
    }
  }

  async create(data: {
    organizationId: string
    title: string
    description: string
    departmentId?: string
    internalNotes?: string
    fixedFields?: object
    fixedFieldsOrder?: string[]
    customFields?: object[]
    previewLayout?: string
    fastTrack?: boolean
    createdById: string
    locations: { cityId?: number; countryId: number; isRemote?: boolean }[]
  }): Promise<JobPostingDto> {
    const jobPostingId = randomBytes(12).toString("hex")

    // Deduplicate locations before creating
    const uniqueLocations = this.deduplicateLocations(data.locations)

    const jobPosting = await this.prisma.jobPosting.create({
      data: {
        id: jobPostingId,
        organizationId: data.organizationId,
        title: data.title,
        description: data.description,
        departmentId: data.departmentId,
        internalNotes: data.internalNotes,
        fixedFields: data.fixedFields || {},
        fixedFieldsOrder: data.fixedFieldsOrder || [],
        customFields: data.customFields || [],
        previewLayout:
          data.previewLayout as unknown as Prisma.EnumPreviewLayoutFieldUpdateOperationsInput["set"],
        fastTrack: data.fastTrack || false,
        createdById: data.createdById,
        locations: {
          create: uniqueLocations.map((loc) => ({
            id: randomBytes(12).toString("hex"),
            cityId: loc.cityId,
            countryId: loc.countryId,
            isRemote: loc.isRemote || false,
          })),
        },
      },
    })

    return this.toDto(jobPosting)
  }

  async update(
    jobPostingId: string,
    organizationId: string,
    data: {
      title?: string
      description?: string
      departmentId?: string | null
      internalNotes?: string | null
      status?: JobPostingStatus
      fixedFields?: Record<string, unknown>
      fixedFieldsOrder?: string[]
      customFields?: unknown[]
      previewLayout?: PreviewLayout
      fastTrack?: boolean
      updatedById?: string
    }
  ): Promise<JobPostingDto | null> {
    const updateInput: Prisma.JobPostingUncheckedUpdateInput = {
      ...data,
      fixedFields: data.fixedFields as Prisma.InputJsonValue,
      fixedFieldsOrder: data.fixedFieldsOrder as Prisma.InputJsonValue,
      customFields: data.customFields as Prisma.InputJsonValue,
    }

    const result = await this.prisma.jobPosting.updateMany({
      where: { id: jobPostingId, organizationId, deletedAt: null },
      data: updateInput,
    })

    if (result.count === 0) {
      return null
    }

    const jobPosting = await this.prisma.jobPosting.findUnique({
      where: { id: jobPostingId },
    })

    return jobPosting ? this.toDto(jobPosting) : null
  }

  async softDelete(jobPostingId: string, organizationId: string): Promise<boolean> {
    const result = await this.prisma.jobPosting.updateMany({
      where: { id: jobPostingId, organizationId, deletedAt: null },
      data: { deletedAt: new Date() },
    })

    return result.count > 0
  }

  async findLocation(
    jobPostingId: string,
    data: { cityId?: number; countryId: number; isRemote: boolean }
  ): Promise<JobPostingLocationDto | null> {
    const location = await this.prisma.jobPostingLocation.findFirst({
      where: {
        jobPostingId,
        cityId: data.cityId ?? null,
        countryId: data.countryId,
        isRemote: data.isRemote,
        deletedAt: null,
      },
      include: locationInclude,
    })

    return location ? this.toLocationDto(location) : null
  }

  async addLocation(
    jobPostingId: string,
    data: { cityId?: number; countryId: number; isRemote?: boolean }
  ): Promise<JobPostingLocationDto> {
    const location = await this.prisma.jobPostingLocation.create({
      data: {
        id: randomBytes(12).toString("hex"),
        jobPostingId,
        cityId: data.cityId,
        countryId: data.countryId,
        isRemote: data.isRemote || false,
      },
      include: locationInclude,
    })

    return this.toLocationDto(location)
  }

  async removeLocation(locationId: string): Promise<void> {
    await this.prisma.jobPostingLocation.update({
      where: { id: locationId },
      data: { deletedAt: new Date() },
    })
  }

  async replaceLocations(
    jobPostingId: string,
    locations: { cityId?: number; countryId: number; isRemote?: boolean }[]
  ): Promise<void> {
    // Soft delete all existing locations
    await this.prisma.jobPostingLocation.updateMany({
      where: { jobPostingId, deletedAt: null },
      data: { deletedAt: new Date() },
    })

    // Deduplicate locations before creating
    const uniqueLocations = this.deduplicateLocations(locations)

    // Create new locations
    if (uniqueLocations.length > 0) {
      await this.prisma.jobPostingLocation.createMany({
        data: uniqueLocations.map((loc) => ({
          id: randomBytes(12).toString("hex"),
          jobPostingId,
          cityId: loc.cityId,
          countryId: loc.countryId,
          isRemote: loc.isRemote || false,
        })),
      })
    }
  }

  /**
   * Removes duplicate locations from the array.
   * Two locations are considered duplicates if they have the same countryId and cityId.
   * The first occurrence is kept, subsequent duplicates are removed.
   */
  private deduplicateLocations<T extends { cityId?: number; countryId: number }>(
    locations: T[]
  ): T[] {
    const seen = new Set<string>()
    return locations.filter((loc) => {
      const key = `${loc.countryId}:${loc.cityId ?? "null"}`
      if (seen.has(key)) {
        return false
      }
      seen.add(key)
      return true
    })
  }

  async getLocationCount(jobPostingId: string): Promise<number> {
    return this.prisma.jobPostingLocation.count({
      where: { jobPostingId, deletedAt: null },
    })
  }

  async getOrganizationId(jobPostingId: string): Promise<string | null> {
    const jobPosting = await this.prisma.jobPosting.findUnique({
      where: { id: jobPostingId },
      select: { organizationId: true },
    })

    return jobPosting?.organizationId || null
  }

  async locationBelongsToJobPosting(locationId: string, jobPostingId: string): Promise<boolean> {
    const location = await this.prisma.jobPostingLocation.findFirst({
      where: { id: locationId, jobPostingId, deletedAt: null },
    })

    return !!location
  }
}
