import { Injectable } from "@nestjs/common"
import { Application, ApplicationStatus } from "@prisma/client"
import { InputJsonValue } from "@prisma/client/runtime/library"
import { plainToInstance } from "class-transformer"

import { ApplicantSummaryDto } from "../../applicants/dtos/applicant.dto"
import { JobPostingSummaryDto } from "../../job-postings/dtos/job-posting.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { ApplicationAnalyticsDto } from "../dtos/analytics.dto"
import { ApplicationDto, ApplicationWithDetailsDto } from "../dtos/application.dto"
import { ApplicationTimeSeriesDto, TimeSeriesDataPointDto } from "../dtos/time-series.dto"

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

  /**
   * Get analytics data for an organization
   */
  async getAnalytics(organizationId: string): Promise<ApplicationAnalyticsDto> {
    const now = new Date()
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)

    // Fetch all applications for this org (we'll process in memory for simplicity)
    const applications = await this.prisma.application.findMany({
      where: { organizationId, deletedAt: null },
      select: {
        id: true,
        status: true,
        submittedAt: true,
        evaluationData: true,
      },
    })

    // Total applications
    const totalApplications = applications.length

    // Applications this week
    const applicationsThisWeek = applications.filter((app) => app.submittedAt >= oneWeekAgo).length

    // Applications last week (7-14 days ago)
    const applicationsLastWeek = applications.filter(
      (app) => app.submittedAt >= twoWeeksAgo && app.submittedAt < oneWeekAgo
    ).length

    // Weekly trend
    let weeklyTrend: "up" | "down" | "stable" = "stable"
    if (applicationsThisWeek > applicationsLastWeek) {
      weeklyTrend = "up"
    } else if (applicationsThisWeek < applicationsLastWeek) {
      weeklyTrend = "down"
    }

    // Extract CV scores from evaluationData
    const cvScores: number[] = []
    for (const app of applications) {
      const evalData = app.evaluationData as Record<string, unknown> | null
      if (evalData && typeof evalData.score === "number") {
        cvScores.push(evalData.score)
      }
    }

    // Average CV score
    const averageCvScore =
      cvScores.length > 0
        ? Math.round((cvScores.reduce((a, b) => a + b, 0) / cvScores.length) * 10) / 10
        : null

    // CV pass rate (score >= 70)
    const passingCvs = cvScores.filter((score) => score >= 70).length
    const cvPassRate = cvScores.length > 0 ? Math.round((passingCvs / cvScores.length) * 100) : null

    // Top scoring CVs (score >= 85)
    const topScoringCvs = cvScores.filter((score) => score >= 85).length

    // Active candidates (PENDING, REVIEWING, INTERVIEW, OFFERED)
    const activeStatuses: ApplicationStatus[] = [
      ApplicationStatus.PENDING,
      ApplicationStatus.REVIEWING,
      ApplicationStatus.INTERVIEW,
      ApplicationStatus.OFFERED,
    ]
    const activeCandidates = applications.filter((app) =>
      activeStatuses.includes(app.status)
    ).length

    // Screening pass-through rate (% that moved past PENDING)
    const movedPastPending = applications.filter(
      (app) => app.status !== ApplicationStatus.PENDING
    ).length
    const screeningPassThroughRate =
      totalApplications > 0 ? Math.round((movedPastPending / totalApplications) * 100) : null

    // Pending review
    const pendingReview = applications.filter(
      (app) => app.status === ApplicationStatus.PENDING
    ).length

    return plainToInstance(
      ApplicationAnalyticsDto,
      {
        totalApplications,
        applicationsThisWeek,
        applicationsLastWeek,
        weeklyTrend,
        averageCvScore,
        cvPassRate,
        topScoringCvs,
        activeCandidates,
        screeningPassThroughRate,
        pendingReview,
      },
      { excludeExtraneousValues: true }
    )
  }

  /**
   * Get time-series data for charts (last 30 days)
   */
  async getTimeSeries(organizationId: string, days = 30): Promise<ApplicationTimeSeriesDto> {
    const now = new Date()
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

    // Fetch applications within the time range
    const applications = await this.prisma.application.findMany({
      where: {
        organizationId,
        deletedAt: null,
        submittedAt: { gte: startDate },
      },
      select: {
        submittedAt: true,
        evaluationData: true,
      },
      orderBy: { submittedAt: "asc" },
    })

    // Create a map of dates for the last N days
    const dateMap = new Map<string, { count: number; scores: number[] }>()
    for (let i = 0; i < days; i++) {
      const date = new Date(now.getTime() - (days - 1 - i) * 24 * 60 * 60 * 1000)
      const dateKey = date.toISOString().split("T")[0]
      dateMap.set(dateKey, { count: 0, scores: [] })
    }

    // Populate the map with application data
    for (const app of applications) {
      const dateKey = app.submittedAt.toISOString().split("T")[0]
      const entry = dateMap.get(dateKey)
      if (entry) {
        entry.count++
        const evalData = app.evaluationData as Record<string, unknown> | null
        if (evalData && typeof evalData.score === "number") {
          entry.scores.push(evalData.score)
        }
      }
    }

    // Convert to arrays
    const applicationsOverTime: TimeSeriesDataPointDto[] = []
    const avgScoreOverTime: TimeSeriesDataPointDto[] = []

    for (const [date, data] of dateMap.entries()) {
      applicationsOverTime.push(
        plainToInstance(
          TimeSeriesDataPointDto,
          { date, value: data.count },
          { excludeExtraneousValues: true }
        )
      )

      const avgScore =
        data.scores.length > 0
          ? Math.round((data.scores.reduce((a, b) => a + b, 0) / data.scores.length) * 10) / 10
          : 0
      avgScoreOverTime.push(
        plainToInstance(
          TimeSeriesDataPointDto,
          { date, value: avgScore },
          { excludeExtraneousValues: true }
        )
      )
    }

    return plainToInstance(
      ApplicationTimeSeriesDto,
      { applicationsOverTime, avgScoreOverTime },
      { excludeExtraneousValues: true }
    )
  }
}
