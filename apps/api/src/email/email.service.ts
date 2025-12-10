import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { Resend } from "resend"

@Injectable()
export class EmailService {
  private resend: Resend

  constructor(private readonly configService: ConfigService) {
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
      console.warn("Email service not configured (missing RESEND_API_KEY)")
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
      console.error("Failed to send invitation email:", error)
      throw error
    }
  }

  async sendWelcome(data: { to: string; name: string }) {
    if (!this.resend) {
      console.warn("Email service not configured (missing RESEND_API_KEY)")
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
      console.error("Failed to send welcome email:", error)
      // Don't throw - welcome emails are non-critical
    }
  }

  async sendPasswordReset(data: { to: string; name: string; resetToken: string }) {
    if (!this.resend) {
      console.warn("Email service not configured (missing RESEND_API_KEY)")
      return
    }

    const appUrl = this.configService.get<string>("FRONTEND_URL") || "http://localhost:3003"
    const resetUrl = `${appUrl}/auth/reset-password?token=${data.resetToken}`

    try {
      await this.resend.emails.send({
        from: this.configService.get<string>("EMAIL_FROM") || "noreply@crocova.com",
        to: data.to,
        subject: "Reset Your Password",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h1>Password Reset Request</h1>
            <p>Hi ${data.name},</p>
            <p>We received a request to reset your password. Click the link below to create a new password:</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #8B5CF6; color: white; text-decoration: none; border-radius: 6px; margin: 16px 0;">
              Reset Password
            </a>
            <p>Or copy and paste this URL into your browser:</p>
            <p style="word-break: break-all; color: #666;">${resetUrl}</p>
            <p style="color: #666; font-size: 14px; margin-top: 32px;">
              This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.
            </p>
          </div>
        `,
      })
    } catch (error) {
      console.error("Failed to send password reset email:", error)
      throw error
    }
  }
}
