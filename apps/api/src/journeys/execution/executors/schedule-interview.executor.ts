import { Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { InterviewFormat } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { InterviewTemplatesService } from "../../../interview-templates/services/interview-templates.service"
import { SchedulingService } from "../../../scheduling/services/scheduling.service"
import { JourneyExecutionsRepository } from "../../repositories/journey-executions.repository"
import {
  ConfigValidationResult,
  StepErrorCode,
  StepExecutionContext,
  StepExecutionResult,
} from "../interfaces"
import { BaseStepExecutor } from "./base-step-executor"

/**
 * Interviewer slot assignment (from frontend)
 */
interface InterviewerSlotAssignment {
  type: "POOL" | "SPECIFIC"
  poolId?: string
  interviewerId?: string
}

/**
 * Configuration for SCHEDULE_INTERVIEW step
 */
export interface ScheduleInterviewStepConfig {
  /** Interview template ID to use (loads config from template) */
  templateId?: string
  /** Interview title (default: "Interview for {jobTitle}") */
  title?: string
  /** Interview description */
  description?: string
  /** Duration in minutes (default: 60) */
  duration?: number
  /** Interview format (default: VIDEO_CALL) */
  format?: InterviewFormat
  /** Per-slot interviewer assignments (frontend format) */
  interviewerSlots?: InterviewerSlotAssignment[]
  /** Pool ID to select interviewer from (legacy/direct format) */
  poolId?: string
  /** Specific interviewer user IDs (legacy/direct format) */
  interviewerIds?: string[]
  /** Maximum allowed reschedules (default: 2) */
  maxReschedules?: number
  /** Send booking link to candidate automatically (default: true) */
  sendBookingLink?: boolean
  /** Buffer minutes between interviews (from template) */
  bufferMinutes?: number
  /** Scheduling window in days (from template) */
  schedulingWindowDays?: number
  /** Reschedule deadline in hours (from template) */
  rescheduleDeadlineHours?: number
}

/**
 * Output from SCHEDULE_INTERVIEW step
 */
export interface ScheduleInterviewStepOutput {
  /** Created interview ID */
  interviewId: string
  /** Booking token for self-scheduling */
  bookingToken: string
  /** Full booking URL */
  bookingUrl: string
  /** Interview title */
  title: string
  /** Interview duration in minutes */
  duration: number
  /** Interview format */
  format: InterviewFormat
  /** Selected interviewer names */
  interviewers: string[]
  /** Whether booking link was sent */
  bookingLinkSent: boolean
  /** Timestamp when step completed */
  createdAt: string
  /** Current booking status - starts as PENDING, updated to BOOKED when candidate books */
  bookingStatus: "PENDING" | "BOOKED" | "COMPLETED" | "NO_SHOW" | "CANCELLED"
  /** Scheduled date/time if booked (ISO string) */
  scheduledAt?: string
  /** Timezone of scheduled interview */
  scheduledTimezone?: string
  /** Meeting link if available */
  meetingLink?: string
}

/**
 * SCHEDULE_INTERVIEW Step Executor
 * Creates an interview and sends booking link to the candidate
 */
@Injectable()
export class ScheduleInterviewExecutor extends BaseStepExecutor {
  protected readonly stepTypeName = "SCHEDULE_INTERVIEW"

  constructor(
    @Inject(getLoggerToken(ScheduleInterviewExecutor.name))
    protected readonly logger: CrocovaLogger,
    private readonly configService: ConfigService,
    private readonly schedulingService: SchedulingService,
    private readonly journeyExecutionsRepository: JourneyExecutionsRepository,
    private readonly interviewTemplatesService: InterviewTemplatesService
  ) {
    super()
  }

  /**
   * Execute interview scheduling
   */
  protected async executeInternal(context: StepExecutionContext): Promise<StepExecutionResult> {
    const stepConfig = context.step.config as ScheduleInterviewStepConfig

    this.logger.log("Scheduling interview for candidate", {
      executionId: context.executionId,
      applicationId: context.application.id,
      templateId: stepConfig.templateId,
      poolId: stepConfig.poolId,
    })

    try {
      // Get applicant info
      const applicantInfo = await this.journeyExecutionsRepository.getApplicantInfo(
        context.application.id
      )

      if (!applicantInfo) {
        return this.failure(
          StepErrorCode.VALIDATION_ERROR,
          "Could not retrieve applicant information for scheduling",
          false,
          { applicationId: context.application.id }
        )
      }

      // Get job posting info for title
      const jobPosting = await this.journeyExecutionsRepository.getJobPostingContextForAnalysis(
        context.application.id
      )

      // Get organization ID from execution
      const execution = await this.journeyExecutionsRepository.findById(context.executionId)
      if (!execution) {
        return this.failure(
          StepErrorCode.INTERNAL_ERROR,
          "Could not retrieve execution information",
          false
        )
      }

      // Load and merge template config if specified
      const config = await this.loadAndMergeTemplateConfig(
        stepConfig,
        execution.organizationId,
        context.executionId
      )

      // Build interview title
      const title = config.title || `Interview for ${jobPosting?.title || "Open Position"}`

      // Extract poolId and interviewerIds from interviewerSlots (frontend format)
      // or fall back to legacy direct config format
      let poolId = config.poolId
      let interviewerIds = config.interviewerIds || []

      if (config.interviewerSlots && config.interviewerSlots.length > 0) {
        // When interviewerSlots is present, reset legacy values to prevent mixing
        poolId = undefined
        interviewerIds = []

        // Extract from interviewerSlots
        const poolSlot = config.interviewerSlots.find((s) => s.type === "POOL" && s.poolId)
        if (poolSlot?.poolId) {
          poolId = poolSlot.poolId
        }

        const specificIds = config.interviewerSlots
          .filter((s) => s.type === "SPECIFIC" && s.interviewerId)
          .map((s) => s.interviewerId!)

        if (specificIds.length > 0) {
          interviewerIds = specificIds
        }
      }

      // Create the interview
      this.logger.debug("Creating interview with config", {
        executionId: context.executionId,
        templateId: stepConfig.templateId,
        poolId,
        interviewerIds,
        hasPoolId: !!poolId,
        hasInterviewerIds: interviewerIds.length > 0,
        rawInterviewerSlots: config.interviewerSlots,
      })

      const interview = await this.schedulingService.create(execution.organizationId, {
        title,
        description: config.description,
        duration: config.duration || 60,
        format: config.format || InterviewFormat.VIDEO_CALL,
        candidateEmail: applicantInfo.email,
        candidateName: `${applicantInfo.firstName} ${applicantInfo.lastName}`,
        journeyExecutionId: context.executionId,
        poolId,
        participants:
          interviewerIds.length > 0
            ? interviewerIds.map((userId) => ({
                userId,
                isRequired: true,
              }))
            : undefined,
        maxReschedules: config.maxReschedules ?? 2,
        templateId: stepConfig.templateId,
        bufferMinutes: config.bufferMinutes,
        schedulingWindowDays: config.schedulingWindowDays,
        rescheduleDeadlineHours: config.rescheduleDeadlineHours,
      })

      this.logger.debug("Interview created with participants", {
        executionId: context.executionId,
        interviewId: interview.id,
        participantCount: interview.participants.length,
      })

      // Get booking URL
      const baseUrl = this.configService.get<string>("APP_URL") || "https://app.crocova.com"
      const bookingUrl = await this.schedulingService.getBookingUrl(interview.id, baseUrl)

      // Send booking link if configured (default: true)
      const shouldSendBookingLink = config.sendBookingLink !== false
      if (shouldSendBookingLink) {
        // Mark as sent (actual email sending would be done via notification system)
        await this.schedulingService.markBookingLinkSent(interview.id)
      }

      // Build output
      const output: ScheduleInterviewStepOutput = {
        interviewId: interview.id,
        bookingToken: interview.bookingToken,
        bookingUrl,
        title: interview.title,
        duration: interview.duration,
        format: interview.format,
        interviewers: interview.participants.map((p) => p.user.name || p.user.email),
        bookingLinkSent: shouldSendBookingLink,
        createdAt: new Date().toISOString(),
        bookingStatus: "PENDING", // Will be updated to "BOOKED" when candidate books
      }

      this.logger.log("Interview created, waiting for candidate booking", {
        executionId: context.executionId,
        interviewId: interview.id,
        bookingToken: interview.bookingToken,
        interviewerCount: interview.participants.length,
      })

      // Return async result - step enters WAITING state until candidate books
      // The bookingToken is used as callbackId for correlation when booking occurs
      return this.async_(interview.bookingToken, output as unknown as Record<string, unknown>)
    } catch (error) {
      this.logger.error("Failed to schedule interview", {
        executionId: context.executionId,
        error: error instanceof Error ? error.message : String(error),
      })

      return this.failure(
        StepErrorCode.INTERNAL_ERROR,
        `Failed to schedule interview: ${error instanceof Error ? error.message : String(error)}`,
        true // Retryable
      )
    }
  }

  /**
   * Load template config and merge with step config (step config overrides template)
   */
  private async loadAndMergeTemplateConfig(
    stepConfig: ScheduleInterviewStepConfig,
    organizationId: string,
    executionId: string
  ): Promise<ScheduleInterviewStepConfig> {
    if (!stepConfig.templateId) {
      return stepConfig
    }

    try {
      const template = await this.interviewTemplatesService.findById(
        stepConfig.templateId,
        organizationId
      )
      if (!template) {
        return stepConfig
      }

      const templateConfig: Partial<ScheduleInterviewStepConfig> = {
        title: template.name,
        description: template.description || undefined,
        duration: template.duration,
        format: template.format,
        interviewerSlots: template.interviewerSlots,
        maxReschedules: template.maxReschedules,
        bufferMinutes: template.bufferMinutes,
        schedulingWindowDays: template.schedulingWindowDays,
        rescheduleDeadlineHours: template.rescheduleDeadlineHours,
      }

      this.logger.log("Loaded template config for interview", {
        executionId,
        templateId: stepConfig.templateId,
        templateName: template.name,
      })

      // Merge: step config overrides template config
      return { ...templateConfig, ...stepConfig }
    } catch (error) {
      this.logger.warn("Failed to load interview template, using step config only", {
        executionId,
        templateId: stepConfig.templateId,
        error: error instanceof Error ? error.message : String(error),
      })
      return stepConfig
    }
  }

  /**
   * Validate interviewerIds field
   */
  private validateInterviewerIds(interviewerIds: unknown): string | null {
    if (interviewerIds === undefined) return null
    if (!Array.isArray(interviewerIds)) return "interviewerIds must be an array"
    if (interviewerIds.some((id) => typeof id !== "string"))
      return "all interviewerIds must be strings"
    return null
  }

  /**
   * Validate SCHEDULE_INTERVIEW step configuration
   */
  validateConfig(config: Record<string, unknown>): ConfigValidationResult {
    const errors: string[] = []

    // duration must be a positive number if provided
    if (config.duration !== undefined) {
      const isValidDuration =
        typeof config.duration === "number" && config.duration >= 15 && config.duration <= 480
      if (!isValidDuration) {
        errors.push("duration must be a number between 15 and 480 minutes")
      }
    }

    // format must be a valid InterviewFormat if provided
    if (config.format !== undefined) {
      const validFormats = ["VIDEO_CALL", "PHONE", "IN_PERSON"]
      if (!validFormats.includes(config.format as string)) {
        errors.push(`format must be one of: ${validFormats.join(", ")}`)
      }
    }

    // maxReschedules must be a non-negative number if provided
    if (config.maxReschedules !== undefined) {
      const isValidMaxReschedules =
        typeof config.maxReschedules === "number" &&
        config.maxReschedules >= 0 &&
        config.maxReschedules <= 5
      if (!isValidMaxReschedules) {
        errors.push("maxReschedules must be a number between 0 and 5")
      }
    }

    // poolId must be a string if provided
    if (config.poolId !== undefined && typeof config.poolId !== "string") {
      errors.push("poolId must be a string")
    }

    // Validate interviewerIds
    const interviewerIdsError = this.validateInterviewerIds(config.interviewerIds)
    if (interviewerIdsError) errors.push(interviewerIdsError)

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    }
  }

  /**
   * Default timeout for interview scheduling
   */
  getDefaultTimeout(): number {
    return 30 // 30 seconds
  }

  /**
   * Description of this step type
   */
  getDescription(): string {
    return "Schedules an interview with the candidate using an interviewer pool or specific interviewers"
  }
}
