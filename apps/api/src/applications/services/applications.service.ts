import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { EventEmitter2 } from "@nestjs/event-emitter"
import { ApplicationStatus } from "@prisma/client"

import { ApplicantsRepository } from "../../applicants/repositories/applicants.repository"
import { JobPostingsService } from "../../job-postings/services/job-postings.service"
import {
  ApplicationCreatedEvent,
  ApplicationStatusChangedEvent,
} from "../../journeys/execution/events/domain-events"
import {
  ApplicationDto,
  ApplicationSummaryDto,
  ApplicationWithDetailsDto,
  PublicApplicationStatusDto,
} from "../dtos/application.dto"
import { CreateApplicationDto } from "../dtos/create-application.dto"
import { UpdateApplicationDto } from "../dtos/update-application.dto"
import { ApplicationsRepository } from "../repositories/applications.repository"
import { ApplicationEventsService } from "./application-events.service"

@Injectable()
export class ApplicationsService {
  private readonly logger = new Logger(ApplicationsService.name)
  private readonly recaptchaSecretKey: string | undefined
  private readonly recaptchaScoreThreshold: number

  constructor(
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

    // Create the application
    const application = await this.applicationsRepository.create({
      applicantId: applicant.id,
      jobPostingId: data.jobPostingId,
      organizationId,
      formResponses: data.formResponses,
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
    return this.applicationsRepository.findAll(organizationId, options)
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
    return this.applicationsRepository.findByJobPosting(jobPostingId, options)
  }

  async findById(
    applicationId: string,
    organizationId: string
  ): Promise<ApplicationWithDetailsDto> {
    const application = await this.applicationsRepository.findById(applicationId, organizationId)

    if (!application) {
      throw new NotFoundException("Application not found")
    }

    return application
  }

  async findByApplicant(
    applicantId: string,
    options?: {
      status?: ApplicationStatus
      limit?: number
      offset?: number
    }
  ): Promise<{ data: ApplicationSummaryDto[]; total: number }> {
    return this.applicationsRepository.findByApplicant(applicantId, options)
  }

  async findPublicByEmail(email: string): Promise<PublicApplicationStatusDto[]> {
    return this.applicationsRepository.findPublicByEmail(email)
  }

  async update(
    applicationId: string,
    organizationId: string,
    userId: string,
    data: UpdateApplicationDto
  ): Promise<ApplicationDto> {
    const existing = await this.applicationsRepository.findById(applicationId, organizationId)

    if (!existing) {
      throw new NotFoundException("Application not found")
    }

    const changedFields = Object.keys(data).filter(
      (key) => data[key as keyof UpdateApplicationDto] !== undefined
    )

    // Check for status change
    const statusChanged = data.status && data.status !== existing.status

    // Handle status transitions
    if (statusChanged) {
      await this.handleStatusTransition(existing.status, data.status!, applicationId, userId)
    }

    const application = await this.applicationsRepository.update(applicationId, organizationId, {
      status: data.status,
      formResponses: data.formResponses,
      resumeUrl: data.resumeUrl,
      resumeFileName: data.resumeFileName,
      coverLetter: data.coverLetter,
      documents: data.documents,
      internalNotes: data.internalNotes,
      evaluationData: data.evaluationData,
      referredBy: data.referredBy,
      referralSource: data.referralSource,
    })

    if (!application) {
      throw new NotFoundException("Application not found")
    }

    // Log events
    if (statusChanged) {
      await this.eventsService.logStatusChanged(
        applicationId,
        userId,
        existing.status,
        data.status!
      )

      // Emit domain event for journey triggering
      this.eventEmitter.emit(
        ApplicationStatusChangedEvent.eventName,
        new ApplicationStatusChangedEvent(
          applicationId,
          organizationId,
          existing.jobPostingId,
          existing.status,
          data.status!,
          userId
        )
      )
    } else if (changedFields.length > 0) {
      await this.eventsService.logUpdated(applicationId, userId, changedFields)
    }

    // Log note added if internal notes changed
    if (data.internalNotes !== undefined && data.internalNotes !== existing.internalNotes) {
      await this.eventsService.logNoteAdded(
        applicationId,
        userId,
        data.internalNotes?.substring(0, 100)
      )
    }

    return application
  }

  async updateStatus(
    applicationId: string,
    organizationId: string,
    userId: string,
    newStatus: ApplicationStatus
  ): Promise<ApplicationDto> {
    const existing = await this.applicationsRepository.findById(applicationId, organizationId)

    if (!existing) {
      throw new NotFoundException("Application not found")
    }

    if (existing.status === newStatus) {
      return existing
    }

    await this.handleStatusTransition(existing.status, newStatus, applicationId, userId)

    const application = await this.applicationsRepository.updateStatus(
      applicationId,
      organizationId,
      newStatus
    )

    if (!application) {
      throw new NotFoundException("Application not found")
    }

    await this.eventsService.logStatusChanged(applicationId, userId, existing.status, newStatus)

    // Emit domain event for journey triggering
    this.eventEmitter.emit(
      ApplicationStatusChangedEvent.eventName,
      new ApplicationStatusChangedEvent(
        applicationId,
        existing.organizationId,
        existing.jobPostingId,
        existing.status,
        newStatus,
        userId
      )
    )

    return application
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

  async delete(
    applicationId: string,
    organizationId: string,
    _userId: string
  ): Promise<{ success: boolean }> {
    const deleted = await this.applicationsRepository.softDelete(applicationId, organizationId)

    if (!deleted) {
      throw new NotFoundException("Application not found")
    }

    return { success: true }
  }

  async withdraw(applicationId: string, reason?: string): Promise<ApplicationDto> {
    const existing = await this.applicationsRepository.findByIdInternal(applicationId)

    if (!existing) {
      throw new NotFoundException("Application not found")
    }

    if (
      existing.status === ApplicationStatus.HIRED ||
      existing.status === ApplicationStatus.REJECTED ||
      existing.status === ApplicationStatus.WITHDRAWN
    ) {
      throw new BadRequestException("Cannot withdraw application in current status")
    }

    const application = await this.applicationsRepository.updateStatusInternal(
      applicationId,
      ApplicationStatus.WITHDRAWN
    )

    if (!application) {
      throw new NotFoundException("Application not found")
    }

    await this.eventsService.logWithdrawn(applicationId, reason)

    return application
  }

  async getApplicationOrganizationId(applicationId: string): Promise<string> {
    const organizationId = await this.applicationsRepository.getOrganizationId(applicationId)

    if (!organizationId) {
      throw new NotFoundException("Application not found")
    }

    return organizationId
  }

  async getCountByStatus(
    organizationId: string,
    jobPostingId?: string
  ): Promise<Record<ApplicationStatus, number>> {
    return this.applicationsRepository.getCountByStatus(organizationId, jobPostingId)
  }

  async getEvents(
    applicationId: string,
    organizationId: string,
    options?: { limit?: number; offset?: number }
  ) {
    // Validate application belongs to organization
    const application = await this.applicationsRepository.findById(applicationId, organizationId)

    if (!application) {
      throw new NotFoundException("Application not found")
    }

    return this.eventsService.getEvents(applicationId, options)
  }
}
