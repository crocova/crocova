import { BadRequestException, ConflictException, Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { EventEmitter2 } from "@nestjs/event-emitter"
import { ApplicationStatus } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { ApplicantsRepository } from "../../applicants/repositories/applicants.repository"
import { JobPostingsService } from "../../job-postings/services/job-postings.service"
import { ApplicationCreatedEvent } from "../../journeys/execution/events/domain-events"
import { ApplicationAnalyticsDto } from "../dtos/analytics.dto"
import { ApplicationDto } from "../dtos/application.dto"
import { CreateApplicationDto } from "../dtos/create-application.dto"
import { ApplicationTimeSeriesDto } from "../dtos/time-series.dto"
import { ApplicationsRepository } from "../repositories/applications.repository"
import { ApplicationEventsService } from "./application-events.service"

@Injectable()
export class ApplicationsService {
  private readonly recaptchaSecretKey: string | undefined
  private readonly recaptchaScoreThreshold: number

  constructor(
    @Inject(getLoggerToken(ApplicationsService.name))
    private readonly logger: CrocovaLogger,
    private readonly applicationsRepository: ApplicationsRepository,
    private readonly applicantsRepository: ApplicantsRepository,
    private readonly jobPostingsService: JobPostingsService,
    private readonly eventsService: ApplicationEventsService,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2
  ) {
    this.recaptchaSecretKey = this.configService.get<string>("RECAPTCHA_SECRET_KEY")
    this.recaptchaScoreThreshold =
      this.configService.get<number>("RECAPTCHA_SCORE_THRESHOLD") ?? 0.5
  }

  /**
   * Verify reCAPTCHA token with Google's API
   * Returns true if verification passes, false otherwise
   */
  private async verifyRecaptchaToken(token: string): Promise<boolean> {
    if (!this.recaptchaSecretKey) {
      this.logger.warn("RECAPTCHA_SECRET_KEY not configured, skipping verification")
      return true // Skip verification if not configured
    }

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

      const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: this.recaptchaSecretKey,
          response: token,
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      const result = await response.json()

      if (!result.success) {
        this.logger.warn("reCAPTCHA verification failed", { errorCodes: result["error-codes"] })
        return false
      }

      // Check score for reCAPTCHA v3
      if (result.score !== undefined && result.score < this.recaptchaScoreThreshold) {
        this.logger.warn("reCAPTCHA score below threshold", {
          score: result.score,
          threshold: this.recaptchaScoreThreshold,
        })
        return false
      }

      this.logger.debug("reCAPTCHA verification passed", { score: result.score })
      return true
    } catch (error: unknown) {
      this.logger.error("reCAPTCHA verification error", { error })
      // Fail-open strategy: don't block legitimate users if Google API is down or times out
      // Trade-off: allows potential spam during API outages
      // Alternative: fail-closed (return false) blocks all submissions during outages
      return true
    }
  }

  async create(data: CreateApplicationDto): Promise<ApplicationDto> {
    // Verify reCAPTCHA token if provided
    if (data.recaptchaToken) {
      const isValid = await this.verifyRecaptchaToken(data.recaptchaToken)
      if (!isValid) {
        throw new BadRequestException("reCAPTCHA verification failed. Please try again.")
      }
    } else if (this.recaptchaSecretKey) {
      // Graceful degradation: accept submission but log warning
      // This happens when: Google script slow to load, blocked by ad blocker, or network issue
      // We prioritize UX over strict security - don't block legitimate users
      this.logger.warn("Application submitted without reCAPTCHA token - accepting with warning", {
        jobPostingId: data.jobPostingId,
        applicantEmail: data.applicant?.email,
        reason: "reCAPTCHA script may not have loaded in time, blocked, or unavailable",
      })
      // Continue with submission - don't reject legitimate users
    }

    // Get job posting to verify it exists and is published
    const jobPosting = await this.jobPostingsService.findPublicById(data.jobPostingId)

    // Get the organization ID from the job posting
    const organizationId = await this.jobPostingsService.getJobPostingOrganizationId(
      data.jobPostingId
    )

    // Find or create applicant
    const { applicant } = await this.applicantsRepository.findOrCreate({
      firstName: data.applicant.firstName,
      lastName: data.applicant.lastName,
      email: data.applicant.email,
      phone: data.applicant.phone,
      profileData: data.applicant.profileData,
      source: data.source,
      sourceDetail: data.sourceDetail,
      gdprConsent: data.applicant.gdprConsent,
      marketingConsent: data.applicant.marketingConsent,
    })

    // Check if applicant already applied to this job
    const existingApplication = await this.applicationsRepository.findByApplicantAndJobPosting(
      applicant.id,
      data.jobPostingId
    )

    if (existingApplication) {
      throw new ConflictException("You have already applied to this job posting")
    }

    // Create form fields snapshot for historical accuracy
    // This preserves the exact questions and structure at the time of submission,
    // even if the question groups are later updated
    const formFieldsSnapshot = jobPosting.customFields.map((field) => ({
      fieldId: field.id,
      label: field.label,
      type: field.type,
      required: field.required,
      options: field.options,
      sourceType: field.sourceType,
      sourceGroupId: field.sourceGroupId,
      sourceGroupName: field.sourceGroupName,
    }))

    // Create the application
    const application = await this.applicationsRepository.create({
      applicantId: applicant.id,
      jobPostingId: data.jobPostingId,
      organizationId,
      formResponses: data.formResponses,
      formFieldsSnapshot,
      resumeUrl: data.resumeUrl,
      resumeFileName: data.resumeFileName,
      coverLetter: data.coverLetter,
      documents: data.documents,
      referralSource: data.referralSource,
    })

    // Log creation event
    await this.eventsService.logCreated(application.id, {
      applicantEmail: applicant.email,
      jobPostingTitle: jobPosting.title,
    })

    // Emit domain event for journey triggering
    this.eventEmitter.emit(
      ApplicationCreatedEvent.eventName,
      new ApplicationCreatedEvent(application.id, applicant.id, data.jobPostingId, organizationId)
    )

    return application
  }

  /**
   * Get analytics data for an organization
   */
  async getAnalytics(organizationId: string): Promise<ApplicationAnalyticsDto> {
    return this.applicationsRepository.getAnalytics(organizationId)
  }

  /**
   * Get time-series data for charts
   */
  async getTimeSeries(organizationId: string, days = 30): Promise<ApplicationTimeSeriesDto> {
    return this.applicationsRepository.getTimeSeries(organizationId, days)
  }

  private async handleStatusTransition(
    currentStatus: ApplicationStatus,
    newStatus: ApplicationStatus,
    _applicationId: string,
    _userId: string
  ): Promise<void> {
    // Validate status transitions
    const validTransitions: Record<ApplicationStatus, ApplicationStatus[]> = {
      [ApplicationStatus.PENDING]: [
        ApplicationStatus.REVIEWING,
        ApplicationStatus.REJECTED,
        ApplicationStatus.WITHDRAWN,
      ],
      [ApplicationStatus.REVIEWING]: [
        ApplicationStatus.INTERVIEW,
        ApplicationStatus.REJECTED,
        ApplicationStatus.WITHDRAWN,
      ],
      [ApplicationStatus.INTERVIEW]: [
        ApplicationStatus.OFFERED,
        ApplicationStatus.REJECTED,
        ApplicationStatus.WITHDRAWN,
      ],
      [ApplicationStatus.OFFERED]: [
        ApplicationStatus.HIRED,
        ApplicationStatus.REJECTED,
        ApplicationStatus.WITHDRAWN,
      ],
      [ApplicationStatus.REJECTED]: [], // Terminal state
      [ApplicationStatus.HIRED]: [], // Terminal state
      [ApplicationStatus.WITHDRAWN]: [], // Terminal state
    }

    const allowedNextStates = validTransitions[currentStatus]

    if (!allowedNextStates.includes(newStatus)) {
      throw new BadRequestException(`Cannot transition from ${currentStatus} to ${newStatus}`)
    }
  }
}
