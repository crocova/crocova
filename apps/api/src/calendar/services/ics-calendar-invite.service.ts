import { Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { createEvents, EventAttributes } from "ics"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { GmailService } from "../../email/gmail.service"
import { JourneyExecutionsRepository } from "../../journeys/repositories/journey-executions.repository"
import { AccountsRepository } from "../../users/repositories/accounts.repository"

/**
 * Parameters for sending interview calendar invites
 */
export interface SendInterviewInvitesParams {
  interviewId: string
  title: string
  description: string | null
  scheduledAt: Date
  duration: number
  timezone: string
  meetingLink: string | null
  candidateEmail: string
  candidateName: string
  participants: Array<{ email: string; name: string; userId: string }>
  organizationId: string
  journeyExecutionId: string | null
  /** Optional: incrementing number for reschedules (default: 0) */
  sequence?: number
  /** Optional: ICS method - REQUEST for new/update, CANCEL for cancellation */
  method?: "REQUEST" | "CANCEL"
  /** Optional: booking token for generating the booking/reschedule link */
  bookingToken?: string
}

function getSubjectPrefix(method: string, sequence: number): string {
  if (method === "CANCEL") return "Cancelled: "
  if (sequence > 0) return "Updated: "
  return "Interview Scheduled: "
}

/**
 * ICS Calendar Invite Service
 *
 * Generates ICS calendar files and sends them via email to interview participants.
 * Works with both candidates and interviewers, creating calendar events that
 * automatically appear in their calendars (Outlook, Apple Calendar, Google Calendar, etc.)
 */
@Injectable()
export class IcsCalendarInviteService {
  constructor(
    @Inject(getLoggerToken(IcsCalendarInviteService.name))
    private readonly logger: CrocovaLogger,
    private readonly configService: ConfigService,
    private readonly gmailService: GmailService,
    private readonly accountsRepository: AccountsRepository,
    private readonly journeyExecutionsRepository: JourneyExecutionsRepository
  ) {}

  /**
   * Send ICS calendar invites to all participants and the candidate
   */
  async sendInterviewInvites(params: SendInterviewInvitesParams): Promise<void> {
    const {
      interviewId,
      title,
      description,
      scheduledAt,
      duration,
      timezone,
      meetingLink,
      candidateEmail,
      candidateName,
      participants,
      organizationId,
      journeyExecutionId,
      sequence = 0,
      method = "REQUEST",
      bookingToken,
    } = params

    // Get the sender account ID from the journey step config
    const senderAccountId = await this.getSenderAccountId(
      journeyExecutionId,
      organizationId,
      interviewId
    )

    if (!senderAccountId) {
      this.logger.warn("No email sender account configured, skipping ICS invites", {
        interviewId,
        journeyExecutionId,
        organizationId,
      })
      return
    }

    // Get organizer email
    const organizerEmail = await this.getOrganizerEmail(senderAccountId)

    // Build interviewer names for variable replacement
    const interviewerNames = participants.map((p) => p.name).join(", ")

    // Process variable replacement in description
    const processedDescription = this.replaceDescriptionVariables(description, {
      candidateName,
      candidateEmail,
      interviewerNames,
      scheduledAt,
      duration,
      timezone,
      meetingLink,
      bookingToken,
    })

    // Generate ICS content
    const icsContent = this.generateIcsContent({
      interviewId,
      title,
      description: processedDescription,
      scheduledAt,
      duration,
      meetingLink,
      candidateEmail,
      candidateName,
      participants,
      organizerEmail,
      sequence,
      method,
    })

    if (!icsContent) {
      this.logger.error("Failed to generate ICS content", { interviewId })
      return
    }

    // Build email HTML body
    const emailBody = this.buildEmailBody({
      title,
      scheduledAt,
      duration,
      timezone,
      meetingLink,
      method,
    })

    // Build email subject
    const dateFormatted = this.formatDateForSubject(scheduledAt, timezone)
    const subjectPrefix = getSubjectPrefix(method, sequence)
    const emailSubject = `${subjectPrefix}${title} - ${dateFormatted}`

    // Send to candidate
    await this.sendIcsEmail(senderAccountId, candidateEmail, emailSubject, emailBody, icsContent, {
      interviewId,
      recipientType: "candidate",
    })

    // Send to each interviewer
    for (const participant of participants) {
      await this.sendIcsEmail(
        senderAccountId,
        participant.email,
        emailSubject,
        emailBody,
        icsContent,
        { interviewId, recipientType: "interviewer" }
      )
    }
  }

  /**
   * Send an ICS email to a recipient
   */
  private async sendIcsEmail(
    accountId: string,
    to: string,
    subject: string,
    body: string,
    icsContent: string,
    context: { interviewId: string; recipientType: "candidate" | "interviewer" }
  ): Promise<void> {
    try {
      const result = await this.gmailService.sendEmailWithCalendarInvite({
        accountId,
        to,
        subject,
        body,
        icsContent,
        icsFilename: "interview.ics",
      })

      if (result.success) {
        this.logger.log(`ICS invite sent to ${context.recipientType}`, {
          interviewId: context.interviewId,
          email: to,
          messageId: result.messageId,
        })
      } else {
        this.logger.warn(`Failed to send ICS invite to ${context.recipientType}`, {
          interviewId: context.interviewId,
          email: to,
          error: result.error,
        })
      }
    } catch (error) {
      this.logger.error(`Error sending ICS invite to ${context.recipientType}`, {
        interviewId: context.interviewId,
        email: to,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  /**
   * Get the email sender account ID from the journey step configuration.
   * Handles multiple SCHEDULE_INTERVIEW steps by matching the interviewId.
   */
  private async getSenderAccountId(
    journeyExecutionId: string | null,
    organizationId: string,
    interviewId: string
  ): Promise<string | null> {
    // First, try to get from journey step config
    if (journeyExecutionId) {
      const stepConfig = await this.journeyExecutionsRepository.getScheduleInterviewStepConfig(
        journeyExecutionId,
        interviewId
      )
      if (stepConfig?.emailSenderAccountId) {
        return stepConfig.emailSenderAccountId
      }
    }

    // Fallback: try to find a default email sender account for the organization
    const defaultAccount =
      await this.accountsRepository.findGoogleAccountByOrganization(organizationId)

    if (defaultAccount) {
      this.logger.debug("Using fallback sender account for ICS invites", {
        accountId: defaultAccount.id,
        organizationId,
      })
      return defaultAccount.id
    }

    return null
  }

  /**
   * Get the organizer email from the account
   */
  private async getOrganizerEmail(accountId: string): Promise<string> {
    const account = await this.accountsRepository.findByIdWithUser(accountId)
    return account?.userEmail || "noreply@crocova.com"
  }

  /**
   * Generate ICS content for the interview
   */
  private generateIcsContent(params: {
    interviewId: string
    title: string
    description: string | null
    scheduledAt: Date
    duration: number
    meetingLink: string | null
    candidateEmail: string
    candidateName: string
    participants: Array<{ email: string; name: string }>
    organizerEmail: string
    sequence: number
    method: "REQUEST" | "CANCEL"
  }): string | null {
    const {
      interviewId,
      title,
      description,
      scheduledAt,
      duration,
      meetingLink,
      candidateEmail,
      candidateName,
      participants,
      organizerEmail,
      sequence,
      method,
    } = params

    // Build description text
    const descriptionLines: string[] = []
    if (description) {
      descriptionLines.push(description)
      descriptionLines.push("")
    }
    descriptionLines.push(`Candidate: ${candidateName} (${candidateEmail})`)
    if (participants.length > 0) {
      descriptionLines.push("")
      descriptionLines.push("Interviewers:")
      for (const p of participants) {
        descriptionLines.push(`  - ${p.name} (${p.email})`)
      }
    }
    if (meetingLink) {
      descriptionLines.push("")
      descriptionLines.push(`Meeting Link: ${meetingLink}`)
    }

    // Build attendees list
    const attendees = [
      { name: candidateName, email: candidateEmail },
      ...participants.map((p) => ({ name: p.name, email: p.email })),
    ]

    // Create event attributes
    const event: EventAttributes = {
      uid: `interview-${interviewId}@crocova.com`,
      start: [
        scheduledAt.getFullYear(),
        scheduledAt.getMonth() + 1,
        scheduledAt.getDate(),
        scheduledAt.getHours(),
        scheduledAt.getMinutes(),
      ],
      startInputType: "local",
      startOutputType: "local",
      duration: { minutes: duration },
      title,
      description: descriptionLines.join("\\n"),
      location: meetingLink || "Video Call",
      url: meetingLink || undefined,
      organizer: { name: "Crocova", email: organizerEmail },
      attendees: attendees.map((a) => ({
        name: a.name,
        email: a.email,
        rsvp: true,
        partstat: "NEEDS-ACTION",
        role: "REQ-PARTICIPANT",
      })),
      status: method === "CANCEL" ? "CANCELLED" : "CONFIRMED",
      sequence,
      method,
      productId: "-//Crocova//Interview Scheduling//EN",
    }

    // Generate ICS using the ics library
    const result = createEvents([event])

    if (result.error) {
      this.logger.error("Failed to create ICS event", {
        interviewId,
        error: result.error.message,
      })
      return null
    }

    // The ics library returns the content with VCALENDAR wrapper
    // We need to inject the METHOD property at the calendar level
    let icsContent = result.value || ""

    // Ensure METHOD is in the VCALENDAR header (some clients need this)
    if (!icsContent.includes("METHOD:")) {
      icsContent = icsContent.replace("BEGIN:VCALENDAR", `BEGIN:VCALENDAR\r\nMETHOD:${method}`)
    }

    return icsContent
  }

  /**
   * Build the HTML email body for the calendar invite
   */
  private buildEmailBody(params: {
    title: string
    scheduledAt: Date
    duration: number
    timezone: string
    meetingLink: string | null
    method: "REQUEST" | "CANCEL"
  }): string {
    const { title, scheduledAt, duration, timezone, meetingLink, method } = params

    const dateFormatted = this.formatDateReadable(scheduledAt, timezone)
    const timeFormatted = this.formatTimeReadable(scheduledAt, duration, timezone)

    if (method === "CANCEL") {
      return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h2 style="color: #dc2626; margin-bottom: 20px;">Interview Cancelled</h2>

  <p style="margin-bottom: 16px;">The following interview has been cancelled:</p>

  <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
    <p style="margin: 0 0 8px 0;"><strong>${title}</strong></p>
    <p style="margin: 0 0 8px 0; color: #666;">Date: ${dateFormatted}</p>
    <p style="margin: 0 0 8px 0; color: #666;">Time: ${timeFormatted}</p>
  </div>

  <p style="color: #666; font-size: 14px;">Please remove this event from your calendar.</p>
</body>
</html>
      `.trim()
    }

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h2 style="color: #2563eb; margin-bottom: 20px;">Your interview has been scheduled!</h2>

  <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
    <p style="margin: 0 0 8px 0;"><strong>${title}</strong></p>
    <p style="margin: 0 0 8px 0; color: #666;">Date: ${dateFormatted}</p>
    <p style="margin: 0 0 8px 0; color: #666;">Time: ${timeFormatted}</p>
    <p style="margin: 0; color: #666;">Duration: ${duration} minutes</p>
  </div>

  ${
    meetingLink
      ? `
  <div style="margin-bottom: 20px;">
    <p style="margin: 0 0 8px 0;"><strong>Meeting Link:</strong></p>
    <a href="${meetingLink}" style="color: #2563eb; word-break: break-all;">${meetingLink}</a>
  </div>
  `
      : ""
  }

  <p style="color: #666; font-size: 14px;">The calendar invite is attached to this email. It should automatically appear in your calendar.</p>
</body>
</html>
    `.trim()
  }

  /**
   * Format date for email subject (e.g., "Jan 20, 2026")
   */
  private formatDateForSubject(date: Date, timezone: string): string {
    try {
      return date.toLocaleDateString("en-US", {
        timeZone: timezone,
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    } catch {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    }
  }

  /**
   * Format date for readable display (e.g., "Wednesday, January 20, 2026")
   */
  private formatDateReadable(date: Date, timezone: string): string {
    try {
      return date.toLocaleDateString("en-US", {
        timeZone: timezone,
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    } catch {
      return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    }
  }

  /**
   * Format time range for display (e.g., "2:00 PM - 2:45 PM (America/Bogota)")
   */
  private formatTimeReadable(startDate: Date, duration: number, timezone: string): string {
    const endDate = new Date(startDate.getTime() + duration * 60 * 1000)

    try {
      const startTime = startDate.toLocaleTimeString("en-US", {
        timeZone: timezone,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })

      const endTime = endDate.toLocaleTimeString("en-US", {
        timeZone: timezone,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })

      return `${startTime} - ${endTime} (${timezone})`
    } catch {
      const startTime = startDate.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })

      const endTime = endDate.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })

      return `${startTime} - ${endTime}`
    }
  }

  /**
   * Replace template variables in the description
   * Supports: {{candidateName}}, {{candidateEmail}}, {{interviewerNames}},
   * {{interviewDateTime}}, {{interviewMeetingLink}}, {{interviewDuration}}, {{bookingLink}}
   */
  private replaceDescriptionVariables(
    description: string | null,
    params: {
      candidateName: string
      candidateEmail: string
      interviewerNames: string
      scheduledAt: Date
      duration: number
      timezone: string
      meetingLink: string | null
      bookingToken?: string
    }
  ): string | null {
    if (!description) return null

    const frontendUrl = this.configService.get<string>("FRONTEND_URL") || "http://localhost:3003"

    const variables: Record<string, string> = {
      candidateName: params.candidateName,
      candidateEmail: params.candidateEmail,
      interviewerNames: params.interviewerNames,
      interviewDateTime: this.formatDateTimeForVariable(params.scheduledAt, params.timezone),
      interviewMeetingLink: params.meetingLink || "",
      interviewDuration: `${params.duration} minutes`,
      bookingLink: params.bookingToken ? `${frontendUrl}/book/${params.bookingToken}` : "",
    }

    return description.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      return variables[key] !== undefined ? variables[key] : match
    })
  }

  /**
   * Format date/time for variable replacement
   */
  private formatDateTimeForVariable(date: Date, timezone: string): string {
    try {
      const dateStr = date.toLocaleDateString("en-US", {
        timeZone: timezone,
        weekday: "long",
        month: "short",
        day: "numeric",
      })
      const timeStr = date.toLocaleTimeString("en-US", {
        timeZone: timezone,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZoneName: "short",
      })
      return `${dateStr} at ${timeStr}`
    } catch {
      return date.toISOString()
    }
  }
}
