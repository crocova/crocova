import { Injectable } from "@nestjs/common"
import { Application, ApplicationStatus, Prisma } from "@prisma/client"
import { InputJsonValue } from "@prisma/client/runtime/library"
import { plainToInstance } from "class-transformer"

import { ApplicantSummaryDto } from "../../applicants/dtos/applicant.dto"
import { JobPostingSummaryDto } from "../../job-postings/dtos/job-posting.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  ApplicationDto,
  ApplicationSummaryDto,
  ApplicationWithDetailsDto,
  PublicApplicationStatusDto,
} from "../dtos/application.dto"

type ApplicationWithRelations = Application & {
  applicant?: {
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string | null
    resumeUrl: string | null
    createdAt: Date
  }
  jobPosting?: {
    id: string
    organizationId: string
    title: string
    status: string
    department?: { id: string; name: string; description: string | null } | null
    locations?: {
      id: string
      cityId: number | null
      countryId: number
      isRemote: boolean
      city?: { id: number; name: string } | null
      country?: { id: number; name: string }
    }[]
    createdAt: Date
    updatedAt: Date
    organization?: { name: string }
  }
}

const applicantSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  resumeUrl: true,
  createdAt: true,
}

const jobPostingSelect = {
  id: true,
  organizationId: true,
  title: true,
  status: true,
  department: { select: { id: true, name: true, description: true } },
  createdAt: true,
  updatedAt: true,
  organization: { select: { name: true } },
}

@Injectable()
export class ApplicationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(application: Application): ApplicationDto {
    return plainToInstance(
      ApplicationDto,
      {
        ...application,
        formResponses: application.formResponses as Record<string, unknown>,
        documents: application.documents as unknown[],
        evaluationData: application.evaluationData as Record<string, unknown>,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toSummaryDto(application: ApplicationWithRelations): ApplicationSummaryDto {
    return plainToInstance(
      ApplicationSummaryDto,
      {
        id: application.id,
        applicantId: application.applicantId,
        jobPostingId: application.jobPostingId,
        status: application.status,
        submittedAt: application.submittedAt,
        applicant: application.applicant
          ? plainToInstance(ApplicantSummaryDto, application.applicant, {
              excludeExtraneousValues: true,
            })
          : undefined,
        jobPostingTitle: application.jobPosting?.title,
        createdAt: application.createdAt,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithDetailsDto(application: ApplicationWithRelations): ApplicationWithDetailsDto {
    return plainToInstance(
      ApplicationWithDetailsDto,
      {
        ...application,
        formResponses: application.formResponses as Record<string, unknown>,
        documents: application.documents as unknown[],
        evaluationData: application.evaluationData as Record<string, unknown>,
        applicant: application.applicant
          ? plainToInstance(ApplicantSummaryDto, application.applicant, {
              excludeExtraneousValues: true,
            })
          : undefined,
        jobPosting: application.jobPosting
          ? plainToInstance(
              JobPostingSummaryDto,
              {
                ...application.jobPosting,
              },
              { excludeExtraneousValues: true }
            )
          : undefined,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toPublicStatusDto(application: ApplicationWithRelations): PublicApplicationStatusDto {
    return plainToInstance(
      PublicApplicationStatusDto,
      {
        id: application.id,
        status: application.status,
        jobPostingTitle: application.jobPosting?.title,
        organizationName: application.jobPosting?.organization?.name,
        submittedAt: application.submittedAt,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(
    applicationId: string,
    organizationId: string
  ): Promise<ApplicationWithDetailsDto | null> {
    const application = await this.prisma.application.findFirst({
      where: { id: applicationId, organizationId, deletedAt: null },
      include: {
        applicant: { select: applicantSelect },
        jobPosting: { select: jobPostingSelect },
      },
    })

    return application ? this.toWithDetailsDto(application as ApplicationWithRelations) : null
  }

  /**
   * Find application by ID without organization validation.
   * Use only for public endpoints where organization context is not available
   * (e.g., applicant withdrawing their own application).
   */
  async findByIdInternal(applicationId: string): Promise<ApplicationWithDetailsDto | null> {
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId, deletedAt: null },
      include: {
        applicant: { select: applicantSelect },
        jobPosting: { select: jobPostingSelect },
      },
    })

    return application ? this.toWithDetailsDto(application as ApplicationWithRelations) : null
  }

  async findByApplicantAndJobPosting(
    applicantId: string,
    jobPostingId: string
  ): Promise<ApplicationDto | null> {
    const application = await this.prisma.application.findUnique({
      where: {
        applicantId_jobPostingId: { applicantId, jobPostingId },
        deletedAt: null,
      },
    })

    return application ? this.toDto(application) : null
  }

  async findAll(
    organizationId: string,
    options?: {
      jobPostingId?: string
      status?: ApplicationStatus
      applicantId?: string
      search?: string
      limit?: number
      offset?: number
    }
  ): Promise<{ data: ApplicationSummaryDto[]; total: number }> {
    const where: Prisma.ApplicationWhereInput = {
      organizationId,
      deletedAt: null,
      ...(options?.jobPostingId && { jobPostingId: options.jobPostingId }),
      ...(options?.status && { status: options.status }),
      ...(options?.applicantId && { applicantId: options.applicantId }),
      ...(options?.search && {
        applicant: {
          OR: [
            { firstName: { contains: options.search, mode: "insensitive" } },
            { lastName: { contains: options.search, mode: "insensitive" } },
            { email: { contains: options.search, mode: "insensitive" } },
          ],
        },
      }),
    }

    const [applications, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        include: {
          applicant: { select: applicantSelect },
          jobPosting: { select: { id: true, title: true } },
        },
        orderBy: { submittedAt: "desc" },
        take: options?.limit,
        skip: options?.offset,
      }),
      this.prisma.application.count({ where }),
    ])

    return {
      data: applications.map((a) => this.toSummaryDto(a as ApplicationWithRelations)),
      total,
    }
  }

  async findByJobPosting(
    jobPostingId: string,
    options?: {
      status?: ApplicationStatus
      search?: string
      limit?: number
      offset?: number
    }
  ): Promise<{ data: ApplicationSummaryDto[]; total: number }> {
    const where: Prisma.ApplicationWhereInput = {
      jobPostingId,
      deletedAt: null,
      ...(options?.status && { status: options.status }),
      ...(options?.search && {
        applicant: {
          OR: [
            { firstName: { contains: options.search, mode: "insensitive" } },
            { lastName: { contains: options.search, mode: "insensitive" } },
            { email: { contains: options.search, mode: "insensitive" } },
          ],
        },
      }),
    }

    const [applications, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        include: {
          applicant: { select: applicantSelect },
          jobPosting: { select: { id: true, title: true } },
        },
        orderBy: { submittedAt: "desc" },
        take: options?.limit,
        skip: options?.offset,
      }),
      this.prisma.application.count({ where }),
    ])

    return {
      data: applications.map((a) => this.toSummaryDto(a as ApplicationWithRelations)),
      total,
    }
  }

  async findByApplicant(
    applicantId: string,
    options?: {
      status?: ApplicationStatus
      limit?: number
      offset?: number
    }
  ): Promise<{ data: ApplicationSummaryDto[]; total: number }> {
    const where: Prisma.ApplicationWhereInput = {
      applicantId,
      deletedAt: null,
      ...(options?.status && { status: options.status }),
    }

    const [applications, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        include: {
          applicant: { select: applicantSelect },
          jobPosting: { select: { id: true, title: true } },
        },
        orderBy: { submittedAt: "desc" },
        take: options?.limit,
        skip: options?.offset,
      }),
      this.prisma.application.count({ where }),
    ])

    return {
      data: applications.map((a) => this.toSummaryDto(a as ApplicationWithRelations)),
      total,
    }
  }

  async findPublicByEmail(email: string): Promise<PublicApplicationStatusDto[]> {
    const applications = await this.prisma.application.findMany({
      where: {
        applicant: { email },
        deletedAt: null,
      },
      include: {
        jobPosting: {
          select: {
            title: true,
            organization: { select: { name: true } },
          },
        },
      },
      orderBy: { submittedAt: "desc" },
    })

    return applications.map((a) => this.toPublicStatusDto(a as ApplicationWithRelations))
  }

  async create(data: {
    applicantId: string
    jobPostingId: string
    organizationId: string
    formResponses?: Record<string, unknown>
    resumeUrl?: string
    resumeFileName?: string
    coverLetter?: string
    documents?: unknown[]
    referredBy?: string
    referralSource?: string
  }): Promise<ApplicationDto> {
    const application = await this.prisma.application.create({
      data: {
        applicantId: data.applicantId,
        jobPostingId: data.jobPostingId,
        organizationId: data.organizationId,
        formResponses: (data.formResponses || {}) as InputJsonValue,
        resumeUrl: data.resumeUrl,
        resumeFileName: data.resumeFileName,
        coverLetter: data.coverLetter,
        documents: (data.documents || []) as InputJsonValue,
        referredBy: data.referredBy,
        referralSource: data.referralSource,
        status: ApplicationStatus.PENDING,
        submittedAt: new Date(),
      },
    })

    return this.toDto(application)
  }

  async update(
    applicationId: string,
    organizationId: string,
    data: {
      status?: ApplicationStatus
      formResponses?: Record<string, unknown>
      resumeUrl?: string | null
      resumeFileName?: string | null
      coverLetter?: string | null
      documents?: unknown[]
      internalNotes?: string | null
      evaluationData?: Record<string, unknown>
      referredBy?: string | null
      referralSource?: string | null
      reviewedAt?: Date
      interviewedAt?: Date
      offeredAt?: Date
      decidedAt?: Date
    }
  ): Promise<ApplicationDto | null> {
    const updateData: Prisma.ApplicationUncheckedUpdateInput = {
      ...data,
      formResponses: data.formResponses as Prisma.InputJsonValue,
      documents: data.documents as Prisma.InputJsonValue,
      evaluationData: data.evaluationData as Prisma.InputJsonValue,
    }

    const application = await this.prisma.application.updateMany({
      where: { id: applicationId, organizationId, deletedAt: null },
      data: updateData,
    })

    if (application.count === 0) {
      return null
    }

    const updated = await this.prisma.application.findUnique({
      where: { id: applicationId },
    })

    return updated ? this.toDto(updated) : null
  }

  async updateStatus(
    applicationId: string,
    organizationId: string,
    status: ApplicationStatus
  ): Promise<ApplicationDto | null> {
    const timestampUpdates: Partial<Application> = {}

    // Set appropriate timestamp based on status
    switch (status) {
      case ApplicationStatus.REVIEWING:
        timestampUpdates.reviewedAt = new Date()
        break
      case ApplicationStatus.INTERVIEW:
        timestampUpdates.interviewedAt = new Date()
        break
      case ApplicationStatus.OFFERED:
        timestampUpdates.offeredAt = new Date()
        break
      case ApplicationStatus.HIRED:
      case ApplicationStatus.REJECTED:
      case ApplicationStatus.WITHDRAWN:
        timestampUpdates.decidedAt = new Date()
        break
    }

    const result = await this.prisma.application.updateMany({
      where: { id: applicationId, organizationId, deletedAt: null },
      data: {
        status,
        ...timestampUpdates,
      },
    })

    if (result.count === 0) {
      return null
    }

    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
    })

    return application ? this.toDto(application) : null
  }

  /**
   * Update status without organization validation.
   * Use only for public endpoints where organization context is not available
   * (e.g., applicant withdrawing their own application).
   */
  async updateStatusInternal(
    applicationId: string,
    status: ApplicationStatus
  ): Promise<ApplicationDto | null> {
    const existing = await this.prisma.application.findUnique({
      where: { id: applicationId, deletedAt: null },
    })

    if (!existing) {
      return null
    }

    const timestampUpdates: Partial<Application> = {}

    // Set decidedAt for terminal statuses
    if (
      status === ApplicationStatus.HIRED ||
      status === ApplicationStatus.REJECTED ||
      status === ApplicationStatus.WITHDRAWN
    ) {
      timestampUpdates.decidedAt = new Date()
    }

    const application = await this.prisma.application.update({
      where: { id: applicationId },
      data: { status, ...timestampUpdates },
    })

    return this.toDto(application)
  }

  async softDelete(applicationId: string, organizationId: string): Promise<boolean> {
    const result = await this.prisma.application.updateMany({
      where: { id: applicationId, organizationId, deletedAt: null },
      data: { deletedAt: new Date() },
    })

    return result.count > 0
  }

  async getOrganizationId(applicationId: string): Promise<string | null> {
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId, deletedAt: null },
      select: { organizationId: true },
    })

    return application?.organizationId || null
  }

  async getCountByStatus(
    organizationId: string,
    jobPostingId?: string
  ): Promise<Record<ApplicationStatus, number>> {
    const where: Prisma.ApplicationWhereInput = {
      organizationId,
      deletedAt: null,
      ...(jobPostingId && { jobPostingId }),
    }

    const counts = await this.prisma.application.groupBy({
      by: ["status"],
      where,
      _count: { status: true },
    })

    const result: Record<ApplicationStatus, number> = {
      [ApplicationStatus.PENDING]: 0,
      [ApplicationStatus.REVIEWING]: 0,
      [ApplicationStatus.INTERVIEW]: 0,
      [ApplicationStatus.OFFERED]: 0,
      [ApplicationStatus.REJECTED]: 0,
      [ApplicationStatus.HIRED]: 0,
      [ApplicationStatus.WITHDRAWN]: 0,
    }

    counts.forEach((c) => {
      result[c.status] = c._count.status
    })

    return result
  }
}
