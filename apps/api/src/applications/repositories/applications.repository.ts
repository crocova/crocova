import { Injectable } from "@nestjs/common"
import { Application, ApplicationStatus } from "@prisma/client"
import { InputJsonValue } from "@prisma/client/runtime/library"
import { plainToInstance } from "class-transformer"

import { ApplicantSummaryDto } from "../../applicants/dtos/applicant.dto"
import { JobPostingSummaryDto } from "../../job-postings/dtos/job-posting.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { ApplicationDto, ApplicationWithDetailsDto } from "../dtos/application.dto"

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
}
