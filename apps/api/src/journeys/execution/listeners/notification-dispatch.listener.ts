import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"
import { JourneyNotificationChannel, NotificationTriggerCondition } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { EmailTemplateUsagesRepository } from "../../../email-templates/repositories/email-template-usages.repository"
import { EmailTemplatesService } from "../../../email-templates/services/email-templates.service"
import { GmailService } from "../../../email/gmail.service"
import { JourneyExecutionsRepository } from "../../repositories/journey-executions.repository"
import { JourneysRepository } from "../../repositories/journeys.repository"
import { NotificationDispatchLogRepository } from "../../repositories/notification-dispatch-log.repository"
import { StepExecutionsRepository } from "../../repositories/step-executions.repository"
import {
  JourneyExecutionEventNames,
  JourneyExecutionStartedEvent,
  JourneyStepCompletedEvent,
  JourneyStepEnteredWaitingEvent,
  JourneyStepFailedEvent,
  JourneyStepReadyForReviewEvent,
} from "../events/journey-execution.events"

/**
 * Email notification configuration stored in JourneyStepNotification.config
 */
interface EmailNotificationConfig {
  /** The connected Gmail account ID to send from */
  senderAccountId: string
  /** Email template ID to use */
  templateId: string
  /** Recipient type: "applicant" or a specific email address */
  recipient: string
  /** Optional custom variables to merge into template */
  customVariables?: Record<string, string>
}

/**
 * Notification Dispatch Listener
 *
 * Listens to step execution events and dispatches notifications
 * configured on those steps (email, slack, etc.)
 *
 * For EMAIL channel: Uses GmailService to send via connected org Gmail accounts
 */
// Dispatch status values (avoiding prisma import in listeners)
const DISPATCH_STATUS = {
  PENDING: "PENDING",
  SENT: "SENT",
  FAILED: "FAILED",
} as const

// Result of idempotency check
type ExistingDispatch = Awaited<
  ReturnType<NotificationDispatchLogRepository["findByNotificationAndExecution"]>
>
type IdempotencyCheckResult =
  | { shouldSkip: true; existingDispatch?: undefined }
  | { shouldSkip: false; existingDispatch: ExistingDispatch }

@Injectable()
export class NotificationDispatchListener {
  constructor(
    @Inject(getLoggerToken(NotificationDispatchListener.name))
    private readonly logger: CrocovaLogger,
    private readonly stepExecutionsRepository: StepExecutionsRepository,
    private readonly executionsRepository: JourneyExecutionsRepository,
    private readonly journeysRepository: JourneysRepository,
    private readonly gmailService: GmailService,
    private readonly emailTemplatesService: EmailTemplatesService,
    private readonly emailTemplateUsagesRepository: EmailTemplateUsagesRepository,
    private readonly dispatchLogRepository: NotificationDispatchLogRepository
  ) {}

  /**
   * Check idempotency and determine if notification should be skipped
   */
  private async checkIdempotency(
    notificationId: string,
    executionId: string
  ): Promise<IdempotencyCheckResult> {
    const existingDispatch = await this.dispatchLogRepository.findByNotificationAndExecution(
      notificationId,
      executionId
    )

    if (!existingDispatch) {
      return { shouldSkip: false, existingDispatch: null }
    }

    if (existingDispatch.status === DISPATCH_STATUS.SENT) {
      this.logger.debug("Notification already sent, skipping (idempotency)", {
        notificationId,
        executionId,
        sentAt: existingDispatch.sentAt,
        messageId: existingDispatch.messageId,
      })
      return { shouldSkip: true }
    }

    if (existingDispatch.status === DISPATCH_STATUS.PENDING) {
      this.logger.debug("Notification dispatch already in progress, skipping", {
        notificationId,
        executionId,
      })
      return { shouldSkip: true }
    }

    // FAILED status: Allow retry
    this.logger.debug("Retrying previously failed notification", {
      notificationId,
      executionId,
      previousError: existingDispatch.errorMessage,
    })
    return { shouldSkip: false, existingDispatch }
  }

  /**
   * Create or get existing dispatch log, handling race conditions
   */
  private async getOrCreateDispatchLog(
    notificationId: string,
    executionId: string,
    triggerCondition: NotificationTriggerCondition,
    recipientEmail: string,
    existingDispatch: Awaited<
      ReturnType<NotificationDispatchLogRepository["findByNotificationAndExecution"]>
    >
  ): Promise<Awaited<ReturnType<NotificationDispatchLogRepository["create"]>> | null> {
    if (existingDispatch) return existingDispatch

    try {
      return await this.dispatchLogRepository.create({
        notificationId,
        executionId,
        triggerCondition,
        recipientEmail,
      })
    } catch {
      // Unique constraint violation - race condition
      this.logger.debug("Dispatch log already exists (race condition), checking status", {
        notificationId,
        executionId,
      })
      const existing = await this.dispatchLogRepository.findByNotificationAndExecution(
        notificationId,
        executionId
      )
      if (existing?.status === DISPATCH_STATUS.SENT) {
        this.logger.debug("Notification already sent by another process", { notificationId })
        return null
      }
      return existing
    }
  }

  /**
   * Handle step completed events - dispatch ON_SUCCESS and ALWAYS notifications
   */
  @OnEvent(JourneyExecutionEventNames.STEP_COMPLETED)
  async handleStepCompleted(event: JourneyStepCompletedEvent): Promise<void> {
    this.logger.log("STEP_COMPLETED event received - dispatching ON_SUCCESS notifications", {
      stepId: event.stepId,
      stepExecutionId: event.stepExecutionId,
      executionId: event.executionId,
    })

    try {
      await this.dispatchNotifications(
        event.stepId,
        event.executionId,
        NotificationTriggerCondition.ON_SUCCESS
      )
    } catch (error) {
      // Log but don't fail the journey - notifications are side effects
      this.logger.error("Failed to dispatch notifications on step completion", {
        error: error instanceof Error ? error.message : String(error),
        stepId: event.stepId,
        executionId: event.executionId,
      })
    }
  }

  /**
   * Handle step failed events - dispatch ON_FAILURE and ALWAYS notifications
   * Only dispatch if the step will NOT retry (final failure)
   */
  @OnEvent(JourneyExecutionEventNames.STEP_FAILED)
  async handleStepFailed(event: JourneyStepFailedEvent): Promise<void> {
    // Don't send failure notifications if the step will retry
    if (event.willRetry) {
      this.logger.debug("Skipping failure notifications - step will retry", {
        stepId: event.stepId,
        retryCount: event.retryCount,
      })
      return
    }

    this.logger.log("STEP_FAILED event received - dispatching ON_FAILURE notifications", {
      stepId: event.stepId,
      stepExecutionId: event.stepExecutionId,
      executionId: event.executionId,
      failureReason: event.error,
      willRetry: event.willRetry,
    })

    try {
      await this.dispatchNotifications(
        event.stepId,
        event.executionId,
        NotificationTriggerCondition.ON_FAILURE
      )
    } catch (error) {
      this.logger.error("Failed to dispatch notifications on step failure", {
        error: error instanceof Error ? error.message : String(error),
        stepId: event.stepId,
        executionId: event.executionId,
      })
    }
  }

  /**
   * Handle execution started events - dispatch trigger notifications
   */
  @OnEvent(JourneyExecutionEventNames.EXECUTION_STARTED)
  async handleExecutionStarted(event: JourneyExecutionStartedEvent): Promise<void> {
    this.logger.log("Checking for trigger notifications", {
      journeyId: event.journeyId,
      executionId: event.executionId,
    })

    try {
      const notifications = await this.journeysRepository.findTriggerNotificationsForDispatch(
        event.journeyId
      )

      if (notifications.length === 0) {
        this.logger.debug("No trigger notifications configured", { journeyId: event.journeyId })
        return
      }

      this.logger.log(`Found ${notifications.length} trigger notifications to dispatch`, {
        journeyId: event.journeyId,
        notificationDetails: notifications.map((n) => ({
          id: n.id,
          channel: n.channel,
          triggerOn: n.triggerOn,
        })),
      })

      for (const notification of notifications) {
        try {
          if (notification.channel === JourneyNotificationChannel.EMAIL) {
            await this.sendEmailNotification(
              notification.id,
              notification.config,
              event.executionId,
              notification.triggerOn
            )
          } else if (notification.channel === JourneyNotificationChannel.SLACK) {
            this.logger.warn("Slack notifications not yet implemented")
          } else if (notification.channel === JourneyNotificationChannel.LINEAR) {
            this.logger.warn("Linear notifications not yet implemented")
          }
        } catch (error) {
          this.logger.error("Failed to dispatch trigger notification", {
            notificationId: notification.id,
            channel: notification.channel,
            error: error instanceof Error ? error.message : String(error),
          })
        }
      }
    } catch (error) {
      this.logger.error("Failed to dispatch trigger notifications", {
        error: error instanceof Error ? error.message : String(error),
        journeyId: event.journeyId,
        executionId: event.executionId,
      })
    }
  }

  /**
   * Handle step ready for review events - DO NOT dispatch notifications yet
   *
   * This event fires when a step completes execution but requires human review
   * before proceeding (e.g., CV analysis needs recruiter approval/rejection).
   *
   * We intentionally do NOT dispatch notifications here because:
   * 1. The step has not "succeeded" or "failed" - it's pending human decision
   * 2. ON_SUCCESS notifications should only be sent after the reviewer APPROVES
   * 3. ON_FAILURE notifications should only be sent after the reviewer REJECTS
   *
   * The correct notification flow is:
   * - User clicks "Approve" → STEP_COMPLETED event → handleStepCompleted() → ON_SUCCESS
   * - User clicks "Reject" → STEP_FAILED event → handleStepFailed() → ON_FAILURE
   */
  @OnEvent(JourneyExecutionEventNames.STEP_READY_FOR_REVIEW)
  async handleStepReadyForReview(event: JourneyStepReadyForReviewEvent): Promise<void> {
    this.logger.log("STEP_READY_FOR_REVIEW event received - step awaiting human decision", {
      stepId: event.stepId,
      stepExecutionId: event.stepExecutionId,
      executionId: event.executionId,
      journeyId: event.journeyId,
    })

    // No notifications dispatched - waiting for human approval/rejection
    // Notifications will be sent via STEP_COMPLETED or STEP_FAILED events
  }

  /**
   * Handle step entered waiting events - dispatch ON_WAITING notifications
   * This is used for async steps like SCHEDULE_INTERVIEW to send booking links
   * before the candidate has booked (while the step is waiting for callback).
   */
  @OnEvent(JourneyExecutionEventNames.STEP_ENTERED_WAITING)
  async handleStepEnteredWaiting(event: JourneyStepEnteredWaitingEvent): Promise<void> {
    this.logger.log("STEP_ENTERED_WAITING event received - dispatching ON_WAITING notifications", {
      stepId: event.stepId,
      stepExecutionId: event.stepExecutionId,
      executionId: event.executionId,
      callbackId: event.callbackId,
    })

    try {
      await this.dispatchNotifications(
        event.stepId,
        event.executionId,
        NotificationTriggerCondition.ON_WAITING
      )
    } catch (error) {
      // Log but don't fail the journey - notifications are side effects
      this.logger.error("Failed to dispatch notifications on step waiting", {
        error: error instanceof Error ? error.message : String(error),
        stepId: event.stepId,
        executionId: event.executionId,
      })
    }
  }

  /**
   * Find and dispatch all applicable notifications for a step
   */
  private async dispatchNotifications(
    stepId: string,
    executionId: string,
    triggerCondition: NotificationTriggerCondition
  ): Promise<void> {
    // Find all notifications for this step that should trigger
    const notifications = await this.stepExecutionsRepository.findStepNotificationsForDispatch(
      stepId,
      triggerCondition
    )

    if (notifications.length === 0) {
      this.logger.debug("No notifications configured for step", { stepId, triggerCondition })
      return
    }

    this.logger.log(`Found ${notifications.length} notifications to dispatch`, {
      stepId,
      triggerCondition,
      notificationDetails: notifications.map((n) => ({
        id: n.id,
        channel: n.channel,
        triggerOn: n.triggerOn,
      })),
    })

    // Dispatch each notification
    for (const notification of notifications) {
      try {
        if (notification.channel === JourneyNotificationChannel.EMAIL) {
          await this.sendEmailNotification(
            notification.id,
            notification.config,
            executionId,
            triggerCondition
          )
        } else if (notification.channel === JourneyNotificationChannel.SLACK) {
          // TODO: Implement Slack notifications
          this.logger.warn("Slack notifications not yet implemented")
        } else if (notification.channel === JourneyNotificationChannel.LINEAR) {
          // TODO: Implement Linear notifications
          this.logger.warn("Linear notifications not yet implemented")
        }
      } catch (error) {
        this.logger.error("Failed to dispatch notification", {
          notificationId: notification.id,
          channel: notification.channel,
          error: error instanceof Error ? error.message : String(error),
        })
        // Continue with other notifications even if one fails
      }
    }
  }

  /**
   * Send an email notification via Gmail with idempotency protection
   *
   * Flow:
   * 1. Check if notification was already sent for this execution (idempotency)
   * 2. Create PENDING dispatch log (serves as lock)
   * 3. Send email
   * 4. Update dispatch log to SENT or FAILED
   */
  // eslint-disable-next-line sonarjs/cognitive-complexity -- Inherently complex notification workflow with idempotency, template rendering, and error handling
  private async sendEmailNotification(
    notificationId: string,
    configJson: unknown,
    executionId: string,
    triggerCondition: NotificationTriggerCondition
  ): Promise<void> {
    const config = configJson as EmailNotificationConfig

    if (!config.senderAccountId || !config.templateId) {
      this.logger.error("Invalid email notification config - missing required fields", {
        config,
        notificationId,
      })
      return
    }

    // IDEMPOTENCY CHECK
    const idempotencyResult = await this.checkIdempotency(notificationId, executionId)
    if (idempotencyResult.shouldSkip) return
    const { existingDispatch } = idempotencyResult

    // Get execution data
    const executionData = await this.getExecutionData(executionId)
    if (!executionData) {
      this.logger.error("Could not fetch execution data for email notification", {
        executionId,
        notificationId,
      })
      return
    }

    // Resolve recipient
    const recipientEmail = this.resolveRecipient(config.recipient, executionData)
    if (!recipientEmail) {
      this.logger.error("Could not resolve recipient email", {
        recipient: config.recipient,
        executionId,
        notificationId,
      })
      if (!existingDispatch) {
        const log = await this.dispatchLogRepository.create({
          notificationId,
          executionId,
          triggerCondition,
          recipientEmail: config.recipient || "unknown",
        })
        await this.dispatchLogRepository.markFailed(log.id, "Could not resolve recipient email")
      }
      return
    }

    // Get or create dispatch log
    const dispatchLog = await this.getOrCreateDispatchLog(
      notificationId,
      executionId,
      triggerCondition,
      recipientEmail,
      existingDispatch
    )

    if (!dispatchLog) {
      this.logger.error("Failed to create dispatch log", { notificationId, executionId })
      return
    }

    // Get the email template
    const template = await this.emailTemplatesService.findById(
      config.templateId,
      executionData.organizationId
    )

    // Build template variables (camelCase to match template syntax)
    const variables: Record<string, string> = {
      // Applicant variables
      applicantName: `${executionData.applicant.firstName} ${executionData.applicant.lastName}`,
      applicantFirstName: executionData.applicant.firstName,
      applicantLastName: executionData.applicant.lastName,
      applicantEmail: executionData.applicant.email,

      // Job variables
      jobTitle: executionData.jobPosting?.title || "",
      jobDepartment: executionData.jobPosting?.department?.name || "",
      jobLocation: this.formatLocation(executionData.jobPosting?.locations),
      organizationName: executionData.organization?.name || "",

      // Date variable
      currentDate: new Date().toLocaleDateString(),

      // Step outputs (flattened from execution context)
      ...this.flattenStepOutputs(executionData.context),

      // Interview variables (from step outputs)
      ...this.buildInterviewVariables(executionData.context),

      // Custom variables from notification config (highest priority)
      ...config.customVariables,
    }

    // Render template with variables
    const renderedSubject = this.renderTemplate(template.subject, variables)
    const renderedBody = this.renderTemplate(template.body, variables)

    // Validate - skip if any variables are unreplaced
    const missingVariables = this.findUnreplacedVariables(renderedSubject, renderedBody)
    if (missingVariables.length > 0) {
      this.logger.warn("Skipping email notification - missing template variables", {
        missingVariables,
        templateId: config.templateId,
        templateName: template.name,
        executionId,
        availableVariables: Object.keys(variables),
      })
      await this.dispatchLogRepository.markFailed(
        dispatchLog.id,
        `Missing template variables: ${missingVariables.join(", ")}`
      )
      return
    }

    this.logger.log(`Sending notification email to ${recipientEmail}`, {
      notificationId,
      subject: renderedSubject.substring(0, 60) + (renderedSubject.length > 60 ? "..." : ""),
      templateId: config.templateId,
      templateName: template.name,
    })

    // Send via Gmail
    try {
      const result = await this.gmailService.sendEmail({
        accountId: config.senderAccountId,
        to: recipientEmail,
        subject: renderedSubject,
        body: renderedBody,
      })

      if (result.success) {
        // Mark dispatch as sent
        await this.dispatchLogRepository.markSent(dispatchLog.id, result.messageId || "")

        this.logger.log(`Email sent successfully to ${recipientEmail}`, {
          notificationId,
          messageId: result.messageId,
        })

        // Track template usage (secondary, non-critical)
        try {
          await this.emailTemplateUsagesRepository.create({
            templateId: config.templateId,
            organizationId: executionData.organizationId,
            applicationId: executionData.applicationId,
            recipientEmail,
            recipientName: variables.applicantName,
            renderedSubject,
            renderedBody,
            sentById: executionData.journey.createdById,
            metadata: {
              messageId: result.messageId,
              senderAccountId: config.senderAccountId,
              notificationId,
            },
          })
        } catch (trackingError) {
          this.logger.error("Failed to track email template usage", {
            error: trackingError instanceof Error ? trackingError.message : String(trackingError),
            templateId: config.templateId,
          })
        }
      } else {
        // Mark dispatch as failed
        await this.dispatchLogRepository.markFailed(dispatchLog.id, result.error || "Unknown error")
        this.logger.error(`Email send failed to ${recipientEmail}`, {
          notificationId,
          error: result.error,
        })
      }
    } catch (error) {
      // Mark dispatch as failed on exception
      await this.dispatchLogRepository.markFailed(
        dispatchLog.id,
        error instanceof Error ? error.message : String(error)
      )
      this.logger.error("Exception during email send", {
        notificationId,
        error: error instanceof Error ? error.message : String(error),
      })
      throw error
    }
  }

  /**
   * Get all data needed for email template rendering
   */
  private async getExecutionData(executionId: string) {
    return this.executionsRepository.findExecutionWithTemplateData(executionId)
  }

  /**
   * Resolve the recipient email address
   * Supports: "APPLICANT" (or "applicant") for the job applicant, or a direct email address
   */
  private resolveRecipient(
    recipient: string,
    executionData: NonNullable<Awaited<ReturnType<typeof this.getExecutionData>>>
  ): string | null {
    const normalizedRecipient = recipient.toLowerCase()

    this.logger.debug(`Resolving recipient "${recipient}"`, {
      applicantEmail: executionData.applicant?.email,
    })

    if (normalizedRecipient === "applicant") {
      const email = executionData.applicant?.email
      if (!email) {
        this.logger.warn("Applicant email is missing from execution data")
      }
      return email || null
    }

    // If it looks like an email address, use it directly
    if (recipient.includes("@")) {
      return recipient
    }

    this.logger.warn(`Unknown recipient type: "${recipient}"`)
    return null
  }

  /**
   * Simple template rendering - replace {{variable}} placeholders
   */
  private renderTemplate(text: string, variables: Record<string, string>): string {
    return text.replace(/\{\{(\w+)\}\}/g, (_, key) => variables[key] || `{{${key}}}`)
  }

  /**
   * Check for unreplaced variables in rendered text
   * Returns array of missing variable names
   */
  private findUnreplacedVariables(subject: string, body: string): string[] {
    const pattern = /\{\{(\w+)\}\}/g
    const missing = new Set<string>()

    let match
    while ((match = pattern.exec(subject)) !== null) {
      missing.add(match[1])
    }

    pattern.lastIndex = 0 // Reset regex state
    while ((match = pattern.exec(body)) !== null) {
      missing.add(match[1])
    }

    return Array.from(missing)
  }

  /**
   * Format location for template variable
   * Returns "City, Country" or "Remote" or empty string
   */
  private formatLocation(
    locations?: Array<{
      city: { name: string } | null
      country: { name: string }
      isRemote: boolean
    }>
  ): string {
    if (!locations || locations.length === 0) return ""

    const loc = locations[0]
    if (loc.isRemote) return "Remote"

    const parts: string[] = []
    if (loc.city?.name) parts.push(loc.city.name)
    if (loc.country?.name) parts.push(loc.country.name)

    return parts.join(", ")
  }

  /**
   * Flatten step outputs from execution context into template variables
   * Format: stepNameFieldName → value (camelCase)
   * Example: step "Analyze CV" with output { score: 85 } → analyzeCVScore: "85"
   */
  private flattenStepOutputs(context: Record<string, unknown>): Record<string, string> {
    const variables: Record<string, string> = {}

    const steps = context?.steps as
      | Record<string, { name: string; output: Record<string, unknown> }>
      | undefined

    if (!steps) return variables

    for (const stepData of Object.values(steps)) {
      if (!stepData.name || !stepData.output) continue

      const stepPrefix = this.sanitizeForVariable(stepData.name)

      for (const [key, value] of Object.entries(stepData.output)) {
        // Only include primitive values that can be rendered as strings
        if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
          const varName = `${stepPrefix}${this.capitalize(key)}`
          variables[varName] = String(value)
        }
      }
    }

    return variables
  }

  /**
   * Build interview-specific template variables from execution context
   * Extracts interview data from step outputs (Schedule Interview step)
   */
  private buildInterviewVariables(context: Record<string, unknown>): Record<string, string> {
    const variables: Record<string, string> = {}

    // Look for interview data in step outputs or direct context
    const interview = this.findInterviewData(context)
    if (!interview) return variables

    // DEBUG: Log interview data to understand what we're working with
    this.logger.debug("buildInterviewVariables - found interview data", {
      interviewKeys: Object.keys(interview),
      hasInterviewers: "interviewers" in interview,
      interviewersValue: interview.interviewers,
      hasParticipants: "participants" in interview,
    })

    // Base URL for booking links (use environment variable or fallback)
    const baseUrl = process.env.APP_URL || "https://app.crocova.com"

    // Format date and time if scheduledAt is present
    const scheduledAt = interview.scheduledAt as string | Date | undefined
    if (scheduledAt) {
      const scheduledDate = new Date(scheduledAt)
      const timezone = (interview.timezone as string) || "UTC"

      // Format date: "Wednesday, January 15, 2026"
      const dateStr = scheduledDate.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: timezone,
      })

      // Format time: "2:00 PM EST"
      const timeFormatter = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
        timeZone: timezone,
      })
      const timeStr = timeFormatter.format(scheduledDate)

      // Combined: "Wednesday, January 15, 2026 at 2:00 PM EST"
      variables.interviewDateTime = `${dateStr} at ${timeStr}`
    }

    // Meeting link for video calls
    const meetingLink = interview.meetingLink as string | undefined
    if (meetingLink) {
      variables.interviewMeetingLink = meetingLink
    }

    // Booking link for scheduling/rescheduling
    const bookingToken = interview.bookingToken as string | undefined
    if (bookingToken) {
      variables.interviewBookingLink = `${baseUrl}/book/${bookingToken}`
    }

    // Interviewer names from participants
    const participants = interview.participants as
      | Array<{ user?: { name?: string | null } }>
      | undefined
    if (participants && Array.isArray(participants)) {
      const names = participants
        .filter((p) => p.user?.name)
        .map((p) => p.user?.name)
        .filter((name): name is string => typeof name === "string")

      if (names.length > 0) {
        variables.interviewerNames = names.join(", ")
      }
    }

    // Single interviewer name (if participants not available)
    const interviewerName = interview.interviewerName as string | undefined
    if (!variables.interviewerNames && interviewerName) {
      variables.interviewerNames = interviewerName
    }

    // Check for interviewers array (from ScheduleInterviewExecutor step output)
    // The executor outputs: interviewers: string[] (array of interviewer names)
    const interviewers = interview.interviewers as string[] | undefined
    this.logger.debug("buildInterviewVariables - checking interviewers array", {
      interviewers,
      isArray: Array.isArray(interviewers),
      alreadyHasInterviewerNames: !!variables.interviewerNames,
    })
    if (!variables.interviewerNames && interviewers && Array.isArray(interviewers)) {
      const validNames = interviewers.filter(
        (name): name is string => typeof name === "string" && name.length > 0
      )
      if (validNames.length > 0) {
        variables.interviewerNames = validNames.join(", ")
      }
    }

    this.logger.debug("buildInterviewVariables - final result", {
      variables,
      hasInterviewerNames: !!variables.interviewerNames,
    })

    return variables
  }

  /**
   * Find interview data in the execution context
   * Searches step outputs for interview-related data
   */
  private findInterviewData(context: Record<string, unknown>): Record<string, unknown> | null {
    // Check for direct interview object in context
    if (context?.interview && typeof context.interview === "object") {
      return context.interview as Record<string, unknown>
    }

    // Search through step outputs for interview data
    const steps = context?.steps as
      | Record<string, { name: string; output: Record<string, unknown> }>
      | undefined

    if (!steps) return null

    for (const stepData of Object.values(steps)) {
      if (!stepData.output) continue

      // Look for interview-like data in step output
      const output = stepData.output
      if (output.bookingToken || output.scheduledAt || output.interviewId) {
        return output
      }

      // Check if the output has an interview object
      if (output.interview && typeof output.interview === "object") {
        return output.interview as Record<string, unknown>
      }
    }

    return null
  }

  /**
   * Convert step name to camelCase variable prefix
   * "Analyze CV" → "analyzeCV"
   */
  private sanitizeForVariable(name: string): string {
    return name
      .split(/\s+/)
      .map((word, index) =>
        index === 0
          ? word.toLowerCase()
          : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      )
      .join("")
  }

  /**
   * Capitalize first letter of a string
   */
  private capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1)
  }
}
