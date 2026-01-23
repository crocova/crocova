import { Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { google } from "googleapis"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { AccountsRepository } from "../users/repositories/accounts.repository"

interface SendEmailParams {
  accountId: string
  to: string
  subject: string
  body: string
  replyTo?: string
}

interface SendEmailWithCalendarInviteParams extends SendEmailParams {
  icsContent: string
  icsFilename?: string
}

interface SendEmailResult {
  success: boolean
  messageId?: string
  error?: string
}

@Injectable()
export class GmailService {
  constructor(
    @Inject(getLoggerToken(GmailService.name))
    private readonly logger: CrocovaLogger,
    private readonly configService: ConfigService,
    private readonly accountsRepository: AccountsRepository
  ) {}

  /**
   * Send an email using a user's connected Gmail account
   */
  async sendEmail(params: SendEmailParams): Promise<SendEmailResult> {
    const { accountId, to, subject, body, replyTo } = params

    try {
      // Get the account with tokens and user email
      const account = await this.accountsRepository.findByIdWithUser(accountId)

      if (!account) {
        return { success: false, error: "Account not found" }
      }

      if (!account.refreshToken) {
        return {
          success: false,
          error: "Account has no refresh token. User needs to re-authenticate.",
        }
      }

      // Create OAuth2 client
      const oauth2Client = new google.auth.OAuth2(
        this.configService.get("GOOGLE_CLIENT_ID"),
        this.configService.get("GOOGLE_CLIENT_SECRET"),
        this.configService.get("GOOGLE_CALLBACK_URL")
      )

      // Set credentials
      oauth2Client.setCredentials({
        access_token: account.accessToken,
        refresh_token: account.refreshToken,
      })

      // Check if token needs refresh
      if (this.isTokenExpired(account.expiresAt)) {
        this.logger.log(`Access token expired for account ${accountId}, refreshing...`)
        const { credentials } = await oauth2Client.refreshAccessToken()

        // Update stored tokens
        await this.accountsRepository.updateTokens(accountId, {
          accessToken: credentials.access_token || undefined,
          refreshToken: credentials.refresh_token || account.refreshToken,
          expiresAt: credentials.expiry_date
            ? Math.floor(credentials.expiry_date / 1000)
            : undefined,
        })

        oauth2Client.setCredentials(credentials)
      }

      // Create Gmail client
      const gmail = google.gmail({ version: "v1", auth: oauth2Client })

      // Create the email message in RFC 2822 format
      const emailLines = [
        `From: ${account.userEmail}`,
        `To: ${to}`,
        `Subject: ${subject}`,
        "MIME-Version: 1.0",
        'Content-Type: text/html; charset="UTF-8"',
      ]

      if (replyTo) {
        emailLines.splice(1, 0, `Reply-To: ${replyTo}`)
      }

      emailLines.push("", body)

      const email = emailLines.join("\r\n")

      // Encode to base64url
      const encodedEmail = Buffer.from(email)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "")

      // Send the email
      const response = await gmail.users.messages.send({
        userId: "me",
        requestBody: {
          raw: encodedEmail,
        },
      })

      this.logger.log(`Email sent successfully via Gmail. Message ID: ${response.data.id}`)

      return {
        success: true,
        messageId: response.data.id || undefined,
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      const errorStack = error instanceof Error ? error.stack : undefined
      const errorCode = (error as { code?: number })?.code

      this.logger.error(`Failed to send email via Gmail: ${errorMessage}`, errorStack)

      // Check for specific error types
      if (errorCode === 401 || errorMessage?.includes("invalid_grant")) {
        return {
          success: false,
          error: "Gmail authentication failed. User needs to re-connect their Google account.",
        }
      }

      return {
        success: false,
        error: errorMessage || "Failed to send email",
      }
    }
  }

  /**
   * Send an email with an ICS calendar invite attachment
   * Creates a MIME multipart message with both HTML body and calendar invite
   */
  async sendEmailWithCalendarInvite(
    params: SendEmailWithCalendarInviteParams
  ): Promise<SendEmailResult> {
    const { accountId, to, subject, body, replyTo, icsContent, icsFilename = "invite.ics" } = params

    try {
      // Get the account with tokens and user email
      const account = await this.accountsRepository.findByIdWithUser(accountId)

      if (!account) {
        return { success: false, error: "Account not found" }
      }

      if (!account.refreshToken) {
        return {
          success: false,
          error: "Account has no refresh token. User needs to re-authenticate.",
        }
      }

      // Create OAuth2 client
      const oauth2Client = new google.auth.OAuth2(
        this.configService.get("GOOGLE_CLIENT_ID"),
        this.configService.get("GOOGLE_CLIENT_SECRET"),
        this.configService.get("GOOGLE_CALLBACK_URL")
      )

      // Set credentials
      oauth2Client.setCredentials({
        access_token: account.accessToken,
        refresh_token: account.refreshToken,
      })

      // Check if token needs refresh
      if (this.isTokenExpired(account.expiresAt)) {
        this.logger.log(`Access token expired for account ${accountId}, refreshing...`)
        const { credentials } = await oauth2Client.refreshAccessToken()

        // Update stored tokens
        await this.accountsRepository.updateTokens(accountId, {
          accessToken: credentials.access_token || undefined,
          refreshToken: credentials.refresh_token || account.refreshToken,
          expiresAt: credentials.expiry_date
            ? Math.floor(credentials.expiry_date / 1000)
            : undefined,
        })

        oauth2Client.setCredentials(credentials)
      }

      // Create Gmail client
      const gmail = google.gmail({ version: "v1", auth: oauth2Client })

      // Build MIME multipart message with calendar invite
      const boundary = `boundary_${Date.now()}_${Math.random().toString(36).substring(7)}`
      const icsBase64 = Buffer.from(icsContent).toString("base64")

      const emailParts = [
        `From: ${account.userEmail}`,
        `To: ${to}`,
        `Subject: ${subject}`,
        "MIME-Version: 1.0",
        `Content-Type: multipart/mixed; boundary="${boundary}"`,
      ]

      if (replyTo) {
        emailParts.splice(1, 0, `Reply-To: ${replyTo}`)
      }

      // Build the multipart body
      const mimeBody = [
        "",
        `--${boundary}`,
        'Content-Type: text/html; charset="UTF-8"',
        "",
        body,
        "",
        `--${boundary}`,
        'Content-Type: text/calendar; method=REQUEST; charset="UTF-8"',
        "Content-Transfer-Encoding: base64",
        "",
        icsBase64,
        "",
        `--${boundary}`,
        `Content-Type: application/ics; name="${icsFilename}"`,
        "Content-Transfer-Encoding: base64",
        `Content-Disposition: attachment; filename="${icsFilename}"`,
        "",
        icsBase64,
        "",
        `--${boundary}--`,
      ]

      const email = [...emailParts, ...mimeBody].join("\r\n")

      // Encode to base64url
      const encodedEmail = Buffer.from(email)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "")

      // Send the email
      const response = await gmail.users.messages.send({
        userId: "me",
        requestBody: {
          raw: encodedEmail,
        },
      })

      this.logger.log(
        `Email with calendar invite sent successfully via Gmail. Message ID: ${response.data.id}`
      )

      return {
        success: true,
        messageId: response.data.id || undefined,
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      const errorStack = error instanceof Error ? error.stack : undefined
      const errorCode = (error as { code?: number })?.code

      this.logger.error(
        `Failed to send email with calendar invite via Gmail: ${errorMessage}`,
        errorStack
      )

      // Check for specific error types
      if (errorCode === 401 || errorMessage?.includes("invalid_grant")) {
        return {
          success: false,
          error: "Gmail authentication failed. User needs to re-connect their Google account.",
        }
      }

      return {
        success: false,
        error: errorMessage || "Failed to send email with calendar invite",
      }
    }
  }

  /**
   * Check if the access token is expired or about to expire
   */
  private isTokenExpired(expiresAt: number | null): boolean {
    if (!expiresAt) return true

    // Consider expired if within 5 minutes of expiration
    const bufferSeconds = 300
    const now = Math.floor(Date.now() / 1000)

    return expiresAt - bufferSeconds <= now
  }
}
