import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"
import { JourneyNotificationChannel, NotificationTriggerCondition } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { EmailTemplateUsagesRepository } from "../../../email-templates/repositories/email-template-usages.repository"
import { EmailTemplatesService } from "../../../email-templates/services/email-templates.service"
import { GmailService } from "../../../email/gmail.service"
import { JourneyExecutionsRepository } from "../../repositories/journey-executions.repository"
import { JourneysRepository } from "../../repositories/journeys.repository"
import { StepExecutionsRepository } from "../../repositories/step-executions.repository"
import {
  JourneyExecutionEventNames,
  JourneyExecutionStartedEvent,
  JourneyStepCompletedEvent,
  JourneyStepFailedEvent,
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
    private readonly emailTemplateUsagesRepository: EmailTemplateUsagesRepository
  ) {}

  /**
   * Handle step completed events - dispatch ON_SUCCESS and ALWAYS notifications
   */
  @OnEvent(JourneyExecutionEventNames.STEP_COMPLETED)
  async handleStepCompleted(event: JourneyStepCompletedEvent): Promise<void> {
    this.logger.log("Checking for notifications on step completed", {
      stepId: event.stepId,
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

    this.logger.log("Checking for notifications on step failed", {
      stepId: event.stepId,
      executionId: event.executionId,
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
      })

      for (const notification of notifications) {
        try {
          if (notification.channel === JourneyNotificationChannel.EMAIL) {
            await this.sendEmailNotification(notification.config, event.executionId)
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
    })

    // Dispatch each notification
    for (const notification of notifications) {
      try {
        if (notification.channel === JourneyNotificationChannel.EMAIL) {
          await this.sendEmailNotification(notification.config, executionId)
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
   * Send an email notification via Gmail
   */
  private async sendEmailNotification(configJson: unknown, executionId: string): Promise<void> {
    const config = configJson as EmailNotificationConfig

    if (!config.senderAccountId || !config.templateId) {
      this.logger.error("Invalid email notification config - missing required fields", {
        config,
      })
      return
    }

    // Get execution with all related data for template variables
    const executionData = await this.getExecutionData(executionId)
    if (!executionData) {
      this.logger.error("Could not fetch execution data for email notification", {
        executionId,
      })
      return
    }

    // Determine recipient email
    const recipientEmail = this.resolveRecipient(config.recipient, executionData)
    if (!recipientEmail) {
      this.logger.error("Could not resolve recipient email", {
        recipient: config.recipient,
        executionId,
      })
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
      return
    }

    this.logger.log(`Sending notification email to ${recipientEmail}`, {
      subject: renderedSubject.substring(0, 60) + (renderedSubject.length > 60 ? "..." : ""),
      templateId: config.templateId,
      templateName: template.name,
    })

    // Send via Gmail
    const result = await this.gmailService.sendEmail({
      accountId: config.senderAccountId,
      to: recipientEmail,
      subject: renderedSubject,
      body: renderedBody,
    })

    if (result.success) {
      this.logger.log(`Email sent successfully to ${recipientEmail}`, {
        messageId: result.messageId,
      })

      // Track template usage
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
          },
        })
        this.logger.debug("Email template usage tracked", {
          templateId: config.templateId,
          templateName: template.name,
        })
      } catch (trackingError) {
        // Log but don't fail - tracking is secondary to sending
        this.logger.error("Failed to track email template usage", {
          error: trackingError instanceof Error ? trackingError.message : String(trackingError),
          templateId: config.templateId,
        })
      }
    } else {
      this.logger.error(`Email send failed to ${recipientEmail}: ${result.error}`)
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
