import { Injectable, Logger } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { google } from "googleapis"

import { AccountsRepository } from "../users/repositories/accounts.repository"

interface SendEmailParams {
  accountId: string
  to: string
  subject: string
  body: string
  replyTo?: string
}

interface SendEmailResult {
  success: boolean
  messageId?: string
  error?: string
}

@Injectable()
export class GmailService {
  private readonly logger = new Logger(GmailService.name)

  constructor(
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
   * Check if the access token is expired or about to expire
   */
  private isTokenExpired(expiresAt: number | null): boolean {
    if (!expiresAt) return true

    // Consider expired if within 5 minutes of expiration
    const bufferSeconds = 300
    const now = Math.floor(Date.now() / 1000)

    return expiresAt - bufferSeconds <= now
  }

  /**
   * Verify that an account has valid Gmail credentials
   */
  async verifyAccount(accountId: string): Promise<boolean> {
    try {
      const account = await this.accountsRepository.findById(accountId)

      if (!account || !account.refreshToken) {
        return false
      }

      // Check if the scope includes gmail.send
      if (account.scope && !account.scope.includes("gmail.send")) {
        return false
      }

      return true
    } catch {
      return false
    }
  }
}
