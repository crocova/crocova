import { Injectable, Logger } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"
import { NotificationTriggerCondition } from "@prisma/client"

import { EmailTemplatesService } from "../../../email-templates/services/email-templates.service"
import { GmailService } from "../../../email/gmail.service"
import { PrismaService } from "../../../prisma/prisma.service"
import {
  JourneyExecutionEventNames,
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
  private readonly logger = new Logger(NotificationDispatchListener.name)

  constructor(
    private readonly prisma: PrismaService,
    private readonly gmailService: GmailService,
    private readonly emailTemplatesService: EmailTemplatesService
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
   * Find and dispatch all applicable notifications for a step
   */
  private async dispatchNotifications(
    stepId: string,
    executionId: string,
    triggerCondition: NotificationTriggerCondition
  ): Promise<void> {
    // Find all notifications for this step that should trigger
    const notifications = await this.prisma.journeyStepNotification.findMany({
      where: {
        stepId,
        isEnabled: true,
        deletedAt: null,
        OR: [{ triggerOn: triggerCondition }, { triggerOn: NotificationTriggerCondition.ALWAYS }],
      },
    })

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
        if (notification.channel === "EMAIL") {
          await this.sendEmailNotification(notification.config, executionId)
        } else if (notification.channel === "SLACK") {
          // TODO: Implement Slack notifications
          this.logger.warn("Slack notifications not yet implemented")
        } else if (notification.channel === "LINEAR") {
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

    // Build template variables
    const variables: Record<string, string> = {
      applicant_name: `${executionData.applicant.firstName} ${executionData.applicant.lastName}`,
      applicant_first_name: executionData.applicant.firstName,
      applicant_last_name: executionData.applicant.lastName,
      applicant_email: executionData.applicant.email,
      job_title: executionData.jobPosting?.title || "Position",
      company_name: executionData.organization?.name || "Company",
      ...config.customVariables,
    }

    // Render template with variables
    const renderedSubject = this.renderTemplate(template.subject, variables)
    const renderedBody = this.renderTemplate(template.body, variables)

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
    } else {
      this.logger.error(`Email send failed to ${recipientEmail}: ${result.error}`)
    }
  }

  /**
   * Get all data needed for email template rendering
   */
  private async getExecutionData(executionId: string) {
    const execution = await this.prisma.journeyExecution.findFirst({
      where: { id: executionId, deletedAt: null },
      include: {
        application: {
          include: {
            applicant: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            jobPosting: {
              select: {
                title: true,
              },
            },
          },
        },
        journey: {
          include: {
            organization: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    })

    if (!execution) {
      return null
    }

    return {
      organizationId: execution.organizationId,
      applicant: execution.application.applicant,
      jobPosting: execution.application.jobPosting,
      organization: execution.journey.organization,
    }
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
}
