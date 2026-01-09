import { Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { Resend } from "resend"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

@Injectable()
export class EmailService {
  private resend: Resend

  constructor(
    @Inject(getLoggerToken(EmailService.name))
    private readonly logger: CrocovaLogger,
    private readonly configService: ConfigService
  ) {
    const apiKey = this.configService.get<string>("RESEND_API_KEY")
    if (apiKey) {
      this.resend = new Resend(apiKey)
    }
  }

  async sendInvitation(data: {
    to: string
    inviterName: string
    organizationName: string
    invitationToken: string
    role: string
  }) {
    if (!this.resend) {
      this.logger.warn("Email service not configured (missing RESEND_API_KEY)")
      return
    }

    const appUrl = this.configService.get<string>("FRONTEND_URL") || "http://localhost:3003"
    const invitationUrl = `${appUrl}/auth/accept-invitation?token=${data.invitationToken}`

    try {
      await this.resend.emails.send({
        from: this.configService.get<string>("EMAIL_FROM") || "noreply@crocova.com",
        to: data.to,
        subject: `You've been invited to join ${data.organizationName} on Crocova`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1>You're Invited!</h1>
            <p>${data.inviterName} has invited you to join <strong>${data.organizationName}</strong> as a ${data.role}.</p>
            <p>Click the link below to accept your invitation:</p>
            <a href="${invitationUrl}" style="display: inline-block; padding: 12px 24px; background-color: #a800b7; color: white; text-decoration: none; border-radius: 6px; margin: 16px 0;">
              Accept Invitation
            </a>
            <p>Or copy and paste this URL into your browser:</p>
            <p style="word-break: break-all; color: #666;">${invitationUrl}</p>
            <p style="color: #666; font-size: 14px; margin-top: 32px;">
              This invitation will expire in 7 days. If you didn't expect this invitation, you can safely ignore this email.
            </p>
          </div>
        `,
      })
    } catch (error) {
      this.logger.error("Failed to send invitation email:", error)
      throw error
    }
  }

  async sendWelcome(data: { to: string; name: string }) {
    if (!this.resend) {
      this.logger.warn("Email service not configured (missing RESEND_API_KEY)")
      return
    }

    const appUrl = this.configService.get<string>("FRONTEND_URL") || "http://localhost:3003"

    try {
      await this.resend.emails.send({
        from: this.configService.get<string>("EMAIL_FROM") || "noreply@crocova.com",
        to: data.to,
        subject: "Welcome to Crocova!",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1>Welcome to Crocova, ${data.name}!</h1>
            <p>Your account has been successfully created and activated.</p>
            <p>You can now sign in and start using all the features available to you.</p>
            <a href="${appUrl}" style="display: inline-block; padding: 12px 24px; background-color: #8B5CF6; color: white; text-decoration: none; border-radius: 6px; margin: 16px 0;">
              Go to Dashboard
            </a>
            <p style="color: #666; font-size: 14px; margin-top: 32px;">
              If you have any questions, feel free to reach out to our support team.
            </p>
          </div>
        `,
      })
    } catch (error) {
      this.logger.error("Failed to send welcome email:", error)
      // Don't throw - welcome emails are non-critical
    }
  }

  async sendInterviewReminder(data: {
    to: string
    recipientName: string
    interviewTitle: string
    scheduledAt: Date
    reminderType: "24h" | "1h" | "15m"
    meetingLink?: string | null
  }) {
    if (!this.resend) {
      this.logger.warn("Email service not configured (missing RESEND_API_KEY)")
      return
    }

    const reminderText = {
      "24h": "is tomorrow",
      "1h": "starts in 1 hour",
      "15m": "starts in 15 minutes",
    }[data.reminderType]

    const formattedDate = data.scheduledAt.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
    const formattedTime = data.scheduledAt.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })

    const meetingButton = data.meetingLink
      ? `<a href="${data.meetingLink}" style="display: inline-block; padding: 12px 24px; background-color: #a800b7; color: white; text-decoration: none; border-radius: 6px; margin: 16px 0;">
          Join Meeting
        </a>`
      : ""

    try {
      await this.resend.emails.send({
        from: this.configService.get<string>("EMAIL_FROM") || "noreply@crocova.com",
        to: data.to,
        subject: `Reminder: ${data.interviewTitle} ${reminderText}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1>Interview Reminder</h1>
            <p>Hi ${data.recipientName},</p>
            <p>This is a reminder that your interview <strong>${data.interviewTitle}</strong> ${reminderText}.</p>
            <div style="background-color: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
              <p style="margin: 0;"><strong>📅 Date:</strong> ${formattedDate}</p>
              <p style="margin: 8px 0 0 0;"><strong>🕐 Time:</strong> ${formattedTime}</p>
            </div>
            ${meetingButton}
            <p style="color: #666; font-size: 14px; margin-top: 32px;">
              Please ensure you're prepared and available at the scheduled time.
            </p>
          </div>
        `,
      })

      this.logger.log("Interview reminder email sent", {
        to: data.to,
        reminderType: data.reminderType,
        interviewTitle: data.interviewTitle,
      })
    } catch (error) {
      this.logger.error("Failed to send interview reminder email:", error)
      // Don't throw - reminder emails should not block the process
    }
  }
}
