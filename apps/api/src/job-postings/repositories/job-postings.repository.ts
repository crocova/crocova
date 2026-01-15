import { Injectable } from "@nestjs/common"
import { JobPosting, JobPostingStatus, PreviewLayout, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { DepartmentDto } from "../../departments/dtos/department.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { QuestionGroupReferenceInputDto } from "../dtos/create-job-posting.dto"
import { JobPostingQueryDto } from "../dtos/job-posting-query.dto"
import {
  JobPostingDto,
  JobPostingLocationDto,
  JobPostingSummaryDto,
  JobPostingWithDetailsDto,
  PublicJobPostingDto,
  QuestionGroupReferenceDto,
} from "../dtos/job-posting.dto"

type QuestionGroupReferenceWithGroup = {
  id: string
  questionGroupId: string
  order: number
  createdAt: Date
  questionGroup: {
    id: string
    name: string
    description: string | null
    questions: unknown // JSON array
  }
}

// JSON structure for questions stored in the database
interface QuestionOptionJson {
  id: string
  label: string
  value: string
  order: number
}

interface QuestionJson {
  id: string
  type: string
  label: string
  placeholder?: string
  required: boolean
  options?: QuestionOptionJson[]
}

type JobPostingWithRelations = JobPosting & {
  organization?: {
    name: string
    logo: string | null
    defaultLocale: string
    slug?: string
    careerPage?: { status: string } | null
  }
  department?: { id: string; name: string; description: string | null } | null
  locations?: {
    id: string
    cityId: string | null
    countryId: string
    isRemote: boolean
    city?: { id: string; name: string } | null
    country?: { id: string; name: string }
  }[]
  createdBy?: { id: string; name: string | null; email: string; image: string | null }
  updatedBy?: { id: string; name: string | null; email: string; image: string | null } | null
  _count?: { applications?: number }
  journeyJobPostings?: { journey: { id: string; name: string } }[]
  questionGroupReferences?: QuestionGroupReferenceWithGroup[]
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

const questionGroupReferenceInclude = {
  questionGroup: {
    select: {
      id: true,
      name: true,
      description: true,
      questions: true,
    },
  },
}

@Injectable()
export class JobPostingsRepository {
  constructor(private readonly prisma: PrismaService) {}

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

  private toQuestionGroupReferenceDto(
    ref: QuestionGroupReferenceWithGroup
  ): QuestionGroupReferenceDto {
    const questions = ref.questionGroup.questions as QuestionJson[]

    // Map questions for preview (include full question data)
    const mappedQuestions = Array.isArray(questions)
      ? questions.map((q) => ({
          id: q.id,
          type: q.type,
          label: q.label,
          placeholder: q.placeholder,
          required: q.required,
          options: q.options?.map((opt) => ({
            id: opt.id,
            label: opt.label,
            value: opt.value,
            order: opt.order,
          })),
        }))
      : []

    return plainToInstance(
      QuestionGroupReferenceDto,
      {
        id: ref.id,
        questionGroupId: ref.questionGroupId,
        questionGroupName: ref.questionGroup.name,
        questionGroupDescription: ref.questionGroup.description,
        questionCount: mappedQuestions.length,
        order: ref.order,
        createdAt: ref.createdAt,
        questions: mappedQuestions,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toSummaryDto(jobPosting: JobPostingWithRelations): JobPostingSummaryDto {
    const firstJourney = jobPosting.journeyJobPostings?.[0]?.journey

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
        applicationCount: jobPosting._count?.applications ?? 0,
        journey: firstJourney ? { id: firstJourney.id, name: firstJourney.name } : null,
        createdAt: jobPosting.createdAt,
        updatedAt: jobPosting.updatedAt,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithDetailsDto(jobPosting: JobPostingWithRelations): JobPostingWithDetailsDto {
    // Convert question group references to DTOs
    const questionGroupReferences = (jobPosting.questionGroupReferences || [])
      .map((ref) => this.toQuestionGroupReferenceDto(ref))
      .sort((a, b) => a.order - b.order)

    // Compute expanded custom fields (inline fields + resolved group questions)
    const expandedCustomFields = this.expandCustomFields(jobPosting)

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
        questionGroupReferences,
        expandedCustomFields,
      },
      { excludeExtraneousValues: true }
    )
  }

  /**
   * Expands custom fields by combining inline fields with resolved question group questions.
   * Used for rendering the complete form with all questions.
   */
  private expandCustomFields(jobPosting: JobPostingWithRelations): unknown[] {
    const expandedFields: unknown[] = []

    // Add inline custom fields with source tracking
    const inlineFields = jobPosting.customFields as { id: string; order?: number }[]
    if (Array.isArray(inlineFields)) {
      for (const field of inlineFields) {
        expandedFields.push({
          ...field,
          sourceType: "inline",
          sourceGroupId: null,
          sourceGroupName: null,
        })
      }
    }

    // Add questions from referenced groups
    const refs = jobPosting.questionGroupReferences || []
    for (const ref of refs) {
      const questions = ref.questionGroup.questions as { id: string; order?: number }[]
      if (Array.isArray(questions)) {
        for (const question of questions) {
          expandedFields.push({
            ...question,
            // Combine reference order with question order using fractional ordering:
            // - Group position from ref.order (integer part)
            // - Individual question order within group (fractional part: 0.001 per question)
            // Example: ref.order=1 with questions 0,1,2 → orders 1.000, 1.001, 1.002
            order: ref.order + (question.order ?? 0) * 0.001,
            sourceType: "group",
            sourceGroupId: ref.questionGroup.id,
            sourceGroupName: ref.questionGroup.name,
          })
        }
      }
    }

    // Sort all fields by order
    return expandedFields.sort((a, b) => {
      const orderA = (a as { order?: number }).order ?? 0
      const orderB = (b as { order?: number }).order ?? 0
      return orderA - orderB
    })
  }

  private toPublicDto(jobPosting: JobPostingWithRelations): PublicJobPostingDto {
    // For public pages, always return expanded custom fields (inline + resolved groups)
    const expandedCustomFields = this.expandCustomFields(jobPosting)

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
        organizationSlug: jobPosting.organization?.slug,
        careerPagePublished: jobPosting.organization?.careerPage?.status === "PUBLISHED",
        locations: (jobPosting.locations || []).map((l) => this.toLocationDto(l)),
        fixedFields: jobPosting.fixedFields as Record<string, unknown>,
        fixedFieldsOrder: jobPosting.fixedFieldsOrder as string[],
        customFields: expandedCustomFields,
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
        questionGroupReferences: {
          where: { deletedAt: null },
          orderBy: { order: "asc" },
          include: questionGroupReferenceInclude,
        },
      },
    })

    return jobPosting ? this.toWithDetailsDto(jobPosting) : null
  }

  async findPublicById(jobPostingId: string): Promise<PublicJobPostingDto | null> {
    const jobPosting = await this.prisma.jobPosting.findUnique({
      where: { id: jobPostingId, deletedAt: null, status: JobPostingStatus.PUBLISHED },
      include: {
        organization: {
          select: {
            name: true,
            logo: true,
            defaultLocale: true,
            slug: true,
            careerPage: { select: { status: true } },
          },
        },
        department: { select: { id: true, name: true, description: true } },
        locations: { where: { deletedAt: null }, include: locationInclude },
        questionGroupReferences: {
          where: { deletedAt: null },
          orderBy: { order: "asc" },
          include: questionGroupReferenceInclude,
        },
      },
    })

    return jobPosting ? this.toPublicDto(jobPosting) : null
  }

  async findAll(
    organizationId: string,
    query: JobPostingQueryDto
  ): Promise<{ data: JobPostingSummaryDto[]; total: number }> {
    const {
      page = 1,
      limit = 20,
      search,
      status,
      departmentId,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = query

    // Build where clause with optional filters
    const where: Prisma.JobPostingWhereInput = {
      organizationId,
      deletedAt: null,
      ...(status && { status }),
      ...(departmentId && { departmentId }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" as Prisma.QueryMode } },
          { description: { contains: search, mode: "insensitive" as Prisma.QueryMode } },
        ],
      }),
    }

    // Build dynamic orderBy - handle relation-based sorting
    let orderBy: Prisma.JobPostingOrderByWithRelationInput

    if (sortBy === "department") {
      // Sort by department name (relation field)
      orderBy = { department: { name: sortOrder } }
    } else if (sortBy === "locations") {
      // Sort by number of locations
      orderBy = { locations: { _count: sortOrder } }
    } else if (sortBy === "applications") {
      // Sort by application count
      orderBy = { applications: { _count: sortOrder } }
    } else if (sortBy === "journey") {
      // Sort by number of associated journeys
      orderBy = { journeyJobPostings: { _count: sortOrder } }
    } else {
      // Direct field sorting - only allow safe columns
      const allowedSortColumns = ["title", "status", "createdAt", "updatedAt"] as const
      const orderByColumn = allowedSortColumns.includes(
        sortBy as (typeof allowedSortColumns)[number]
      )
        ? sortBy
        : "createdAt"
      orderBy = { [orderByColumn]: sortOrder }
    }

    // Calculate pagination
    const skip = (page - 1) * limit

    const [jobPostings, total] = await Promise.all([
      this.prisma.jobPosting.findMany({
        where,
        include: {
          department: { select: { id: true, name: true, description: true } },
          locations: { where: { deletedAt: null }, include: locationInclude },
          _count: {
            select: {
              applications: { where: { deletedAt: null } },
            },
          },
          journeyJobPostings: {
            where: { deletedAt: null },
            include: {
              journey: { select: { id: true, name: true } },
            },
            take: 1,
          },
        },
        orderBy,
        take: limit,
        skip,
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
    locations: { cityId?: string; countryId: string; isRemote?: boolean }[]
  }): Promise<JobPostingDto> {
    // Deduplicate locations before creating
    const uniqueLocations = this.deduplicateLocations(data.locations)

    const jobPosting = await this.prisma.jobPosting.create({
      data: {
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

  async replaceLocations(
    jobPostingId: string,
    locations: { cityId?: string; countryId: string; isRemote?: boolean }[]
  ): Promise<void> {
    // Deduplicate locations before creating
    const uniqueLocations = this.deduplicateLocations(locations)

    // Use a transaction to ensure atomicity
    await this.prisma.$transaction(async (tx) => {
      // Soft delete all existing locations
      await tx.jobPostingLocation.updateMany({
        where: { jobPostingId, deletedAt: null },
        data: { deletedAt: new Date() },
      })

      // Create new locations
      if (uniqueLocations.length > 0) {
        await tx.jobPostingLocation.createMany({
          data: uniqueLocations.map((loc) => ({
            jobPostingId,
            cityId: loc.cityId,
            countryId: loc.countryId,
            isRemote: loc.isRemote || false,
          })),
        })
      }
    })
  }

  /**
   * Replaces all question group references for a job posting.
   * Uses a transaction to hard-delete existing references and create new ones atomically.
   * Hard delete is safe here because version snapshots capture the historical state.
   */
  async replaceQuestionGroupReferences(
    jobPostingId: string,
    references: QuestionGroupReferenceInputDto[]
  ): Promise<void> {
    // Deduplicate references (one group can only be referenced once)
    const uniqueRefs = this.deduplicateReferences(references)

    // Use a transaction to ensure atomicity
    await this.prisma.$transaction(async (tx) => {
      // Hard delete all existing references (both active and soft-deleted)
      // This is safe because version snapshots capture historical state
      await tx.jobPostingQuestionGroupReference.deleteMany({
        where: { jobPostingId },
      })

      // Create new references
      if (uniqueRefs.length > 0) {
        await tx.jobPostingQuestionGroupReference.createMany({
          data: uniqueRefs.map((ref) => ({
            jobPostingId,
            questionGroupId: ref.questionGroupId,
            order: ref.order,
          })),
        })
      }
    })
  }

  /**
   * Removes duplicate references from the array.
   * Each question group can only be referenced once per job posting.
   */
  private deduplicateReferences<T extends { questionGroupId: string }>(references: T[]): T[] {
    const seen = new Set<string>()
    return references.filter((ref) => {
      if (seen.has(ref.questionGroupId)) {
        return false
      }
      seen.add(ref.questionGroupId)
      return true
    })
  }

  /**
   * Removes duplicate locations from the array.
   * Two locations are considered duplicates if they have the same countryId and cityId.
   * The first occurrence is kept, subsequent duplicates are removed.
   */
  private deduplicateLocations<
    T extends { cityId?: string; countryId: string; isRemote?: boolean },
  >(locations: T[]): T[] {
    const seen = new Set<string>()
    return locations.filter((loc) => {
      // Include isRemote in the key because a job can have both remote and on-site
      // options for the same country/city
      const key = `${loc.countryId}:${loc.cityId ?? "null"}:${loc.isRemote ?? false}`
      if (seen.has(key)) {
        return false
      }
      seen.add(key)
      return true
    })
  }

  async getOrganizationId(jobPostingId: string): Promise<string | null> {
    const jobPosting = await this.prisma.jobPosting.findUnique({
      where: { id: jobPostingId },
      select: { organizationId: true },
    })

    return jobPosting?.organizationId || null
  }

  async getOrgSlug(organizationId: string): Promise<string | null> {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId, deletedAt: null },
      select: { slug: true },
    })

    return organization?.slug || null
  }

  /**
   * Find raw job posting with all relations for version snapshot.
   * Returns the raw Prisma object (not transformed to DTO).
   * Used by the versioning service to create complete snapshots.
   */
  async findRawWithRelations(jobPostingId: string, organizationId: string) {
    return this.prisma.jobPosting.findFirst({
      where: { id: jobPostingId, organizationId, deletedAt: null },
      include: {
        locations: {
          where: { deletedAt: null },
          include: {
            city: { select: { id: true, name: true } },
            country: { select: { id: true, name: true } },
          },
        },
        questionGroupReferences: {
          where: { deletedAt: null },
          orderBy: { order: "asc" },
          select: {
            id: true,
            questionGroupId: true,
            order: true,
          },
        },
      },
    })
  }
}
