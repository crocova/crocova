import { Inject, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { google } from "googleapis"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { AccountsRepository } from "../users/repositories/accounts.repository"

interface BusyTime {
  start: Date
  end: Date
}

interface GetBusyTimesParams {
  userId: string
  timeMin: Date
  timeMax: Date
  timezone: string
}

interface GetBusyTimesResult {
  success: boolean
  busyTimes: BusyTime[]
  error?: string
  requiresReauth?: boolean
}

interface CreateEventParams {
  userId: string
  title: string
  description?: string
  startTime: Date
  endTime: Date
  timezone: string
  attendees?: Array<{ email: string; displayName?: string }>
  meetingLink?: string
  location?: string
}

interface CreateEventResult {
  success: boolean
  eventId?: string
  eventLink?: string
  error?: string
  requiresReauth?: boolean
}

interface UpdateEventParams extends CreateEventParams {
  eventId: string
}

interface DeleteEventParams {
  userId: string
  eventId: string
}

interface DeleteEventResult {
  success: boolean
  error?: string
  requiresReauth?: boolean
}

@Injectable()
export class GoogleCalendarService {
  constructor(
    @Inject(getLoggerToken(GoogleCalendarService.name))
    private readonly logger: CrocovaLogger,
    private readonly configService: ConfigService,
    private readonly accountsRepository: AccountsRepository
  ) {}

  /**
   * Get busy times from Google Calendar using freebusy.query
   * @param params - Parameters including userId, time range, and timezone
   * @returns Busy time slots from the user's primary Google Calendar
   */
  async getBusyTimes(params: GetBusyTimesParams): Promise<GetBusyTimesResult> {
    const { userId, timeMin, timeMax, timezone } = params

    try {
      // Get Google account for user
      const accounts = await this.accountsRepository.findByUserIdAndProvider(userId, "google")

      if (accounts.length === 0) {
        this.logger.debug(`No Google account found for user ${userId}`)
        return { success: true, busyTimes: [] }
      }

      const account = accounts[0]

      // Check if account has calendar scope (accept either events or freebusy scope)
      if (!this.hasCalendarScope(account.scope)) {
        this.logger.debug(`User ${userId} has not granted calendar permissions`)
        return {
          success: false,
          busyTimes: [],
          error: "Calendar scope not granted",
          requiresReauth: true,
        }
      }

      if (!account.refreshToken) {
        return {
          success: false,
          busyTimes: [],
          error: "No refresh token. User needs to re-authenticate.",
          requiresReauth: true,
        }
      }

      // Create OAuth2 client
      const oauth2Client = new google.auth.OAuth2(
        this.configService.get("GOOGLE_CLIENT_ID"),
        this.configService.get("GOOGLE_CLIENT_SECRET"),
        this.configService.get("GOOGLE_CALLBACK_URL")
      )

      oauth2Client.setCredentials({
        access_token: account.accessToken,
        refresh_token: account.refreshToken,
      })

      // Check if token needs refresh (5-minute buffer)
      if (this.isTokenExpired(account.expiresAt)) {
        this.logger.log(`Access token expired for user ${userId}, refreshing...`)
        const { credentials } = await oauth2Client.refreshAccessToken()

        await this.accountsRepository.updateTokens(account.id, {
          accessToken: credentials.access_token || undefined,
          refreshToken: credentials.refresh_token || account.refreshToken,
          expiresAt: credentials.expiry_date
            ? Math.floor(credentials.expiry_date / 1000)
            : undefined,
        })

        oauth2Client.setCredentials(credentials)
      }

      // Create Calendar client
      const calendar = google.calendar({ version: "v3", auth: oauth2Client })

      // Query free/busy information
      const response = await calendar.freebusy.query({
        requestBody: {
          timeMin: timeMin.toISOString(),
          timeMax: timeMax.toISOString(),
          timeZone: timezone,
          items: [{ id: "primary" }], // Primary calendar only
        },
      })

      const busyTimes: BusyTime[] = []
      const calendars = response.data.calendars

      if (calendars?.primary?.busy) {
        for (const busy of calendars.primary.busy) {
          if (busy.start && busy.end) {
            busyTimes.push({
              start: new Date(busy.start),
              end: new Date(busy.end),
            })
          }
        }
      }

      this.logger.debug(`Retrieved ${busyTimes.length} busy times from Google Calendar`, {
        userId,
        timeMin: timeMin.toISOString(),
        timeMax: timeMax.toISOString(),
      })

      return { success: true, busyTimes }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      const errorCode = (error as { code?: number })?.code

      this.logger.error(`Failed to get busy times from Google Calendar: ${errorMessage}`)

      if (errorCode === 401 || errorMessage?.includes("invalid_grant")) {
        return {
          success: false,
          busyTimes: [],
          error: "Calendar authentication failed. User needs to re-connect.",
          requiresReauth: true,
        }
      }

      if (errorCode === 403 || errorMessage?.includes("insufficientPermissions")) {
        return {
          success: false,
          busyTimes: [],
          error:
            "Calendar access not granted. User needs to re-authenticate with calendar permissions.",
          requiresReauth: true,
        }
      }

      // For other errors, return empty array and log (graceful degradation)
      return {
        success: false,
        busyTimes: [],
        error: errorMessage || "Failed to get calendar busy times",
      }
    }
  }

  /**
   * Create a calendar event in the user's Google Calendar
   */
  async createEvent(params: CreateEventParams): Promise<CreateEventResult> {
    const { userId, title, description, startTime, endTime, timezone, attendees, meetingLink } =
      params

    try {
      const oauth2Client = await this.getAuthenticatedClient(userId)
      if (!oauth2Client) {
        return {
          success: false,
          error: "User not authenticated with Google Calendar",
          requiresReauth: true,
        }
      }

      const calendar = google.calendar({ version: "v3", auth: oauth2Client })

      // Build event body
      const eventBody: {
        summary: string
        description?: string
        start: { dateTime: string; timeZone: string }
        end: { dateTime: string; timeZone: string }
        attendees?: Array<{ email: string; displayName?: string }>
        conferenceData?: {
          entryPoints: Array<{ entryPointType: string; uri: string; label?: string }>
        }
        location?: string
      } = {
        summary: title,
        description: description || "",
        start: {
          dateTime: startTime.toISOString(),
          timeZone: timezone,
        },
        end: {
          dateTime: endTime.toISOString(),
          timeZone: timezone,
        },
      }

      if (attendees && attendees.length > 0) {
        eventBody.attendees = attendees.map((a) => ({
          email: a.email,
          displayName: a.displayName,
        }))
      }

      if (meetingLink) {
        eventBody.conferenceData = {
          entryPoints: [
            {
              entryPointType: "video",
              uri: meetingLink,
              label: "Join Video Call",
            },
          ],
        }
      }

      if (params.location) {
        eventBody.location = params.location
      }

      const response = await calendar.events.insert({
        calendarId: "primary",
        requestBody: eventBody,
        sendUpdates: "all", // Send email notifications to attendees
      })

      this.logger.log("Calendar event created successfully", {
        userId,
        eventId: response.data.id,
        title,
      })

      return {
        success: true,
        eventId: response.data.id || undefined,
        eventLink: response.data.htmlLink || undefined,
      }
    } catch (error) {
      return this.handleCalendarError(error, "create event")
    }
  }

  /**
   * Update an existing calendar event
   */
  async updateEvent(params: UpdateEventParams): Promise<CreateEventResult> {
    const {
      userId,
      eventId,
      title,
      description,
      startTime,
      endTime,
      timezone,
      attendees,
      meetingLink,
    } = params

    try {
      const oauth2Client = await this.getAuthenticatedClient(userId)
      if (!oauth2Client) {
        return {
          success: false,
          error: "User not authenticated with Google Calendar",
          requiresReauth: true,
        }
      }

      const calendar = google.calendar({ version: "v3", auth: oauth2Client })

      // Build event body
      const eventBody: {
        summary: string
        description?: string
        start: { dateTime: string; timeZone: string }
        end: { dateTime: string; timeZone: string }
        attendees?: Array<{ email: string; displayName?: string }>
        conferenceData?: {
          entryPoints: Array<{ entryPointType: string; uri: string; label?: string }>
        }
        location?: string
      } = {
        summary: title,
        description: description || "",
        start: {
          dateTime: startTime.toISOString(),
          timeZone: timezone,
        },
        end: {
          dateTime: endTime.toISOString(),
          timeZone: timezone,
        },
      }

      if (attendees && attendees.length > 0) {
        eventBody.attendees = attendees.map((a) => ({
          email: a.email,
          displayName: a.displayName,
        }))
      }

      if (meetingLink) {
        eventBody.conferenceData = {
          entryPoints: [
            {
              entryPointType: "video",
              uri: meetingLink,
              label: "Join Video Call",
            },
          ],
        }
      }

      if (params.location) {
        eventBody.location = params.location
      }

      const response = await calendar.events.update({
        calendarId: "primary",
        eventId,
        requestBody: eventBody,
        sendUpdates: "all",
      })

      this.logger.log("Calendar event updated successfully", {
        userId,
        eventId,
        title,
      })

      return {
        success: true,
        eventId: response.data.id || undefined,
        eventLink: response.data.htmlLink || undefined,
      }
    } catch (error) {
      return this.handleCalendarError(error, "update event")
    }
  }

  /**
   * Delete a calendar event
   */
  async deleteEvent(params: DeleteEventParams): Promise<DeleteEventResult> {
    const { userId, eventId } = params

    try {
      const oauth2Client = await this.getAuthenticatedClient(userId)
      if (!oauth2Client) {
        return {
          success: false,
          error: "User not authenticated with Google Calendar",
          requiresReauth: true,
        }
      }

      const calendar = google.calendar({ version: "v3", auth: oauth2Client })

      await calendar.events.delete({
        calendarId: "primary",
        eventId,
        sendUpdates: "all",
      })

      this.logger.log("Calendar event deleted successfully", {
        userId,
        eventId,
      })

      return { success: true }
    } catch (error) {
      // If event not found, consider it a success (already deleted)
      const errorCode = (error as { code?: number })?.code
      if (errorCode === 404 || errorCode === 410) {
        this.logger.debug("Calendar event already deleted or not found", { eventId })
        return { success: true }
      }

      return this.handleCalendarError(error, "delete event")
    }
  }

  /**
   * Get an authenticated OAuth2 client for a user
   */
  private async getAuthenticatedClient(userId: string) {
    const accounts = await this.accountsRepository.findByUserIdAndProvider(userId, "google")

    if (accounts.length === 0) {
      this.logger.debug(`No Google account found for user ${userId}`)
      return null
    }

    const account = accounts[0]

    if (!this.hasCalendarScope(account.scope)) {
      this.logger.debug(`User ${userId} has not granted calendar permissions`)
      return null
    }

    if (!account.refreshToken) {
      this.logger.debug(`No refresh token for user ${userId}`)
      return null
    }

    const oauth2Client = new google.auth.OAuth2(
      this.configService.get("GOOGLE_CLIENT_ID"),
      this.configService.get("GOOGLE_CLIENT_SECRET"),
      this.configService.get("GOOGLE_CALLBACK_URL")
    )

    oauth2Client.setCredentials({
      access_token: account.accessToken,
      refresh_token: account.refreshToken,
    })

    // Refresh token if expired
    if (this.isTokenExpired(account.expiresAt)) {
      this.logger.log(`Access token expired for user ${userId}, refreshing...`)
      const { credentials } = await oauth2Client.refreshAccessToken()

      await this.accountsRepository.updateTokens(account.id, {
        accessToken: credentials.access_token || undefined,
        refreshToken: credentials.refresh_token || account.refreshToken,
        expiresAt: credentials.expiry_date ? Math.floor(credentials.expiry_date / 1000) : undefined,
      })

      oauth2Client.setCredentials(credentials)
    }

    return oauth2Client
  }

  /**
   * Check if the user has calendar scope (accept either events or freebusy)
   */
  private hasCalendarScope(scope: string | null): boolean {
    if (!scope) return false
    return scope.includes("calendar.events") || scope.includes("calendar.freebusy")
  }

  /**
   * Handle calendar API errors with consistent error response
   */
  private handleCalendarError(
    error: unknown,
    operation: string
  ): CreateEventResult | DeleteEventResult {
    const errorMessage = error instanceof Error ? error.message : String(error)
    const errorCode = (error as { code?: number })?.code

    this.logger.error(`Failed to ${operation}: ${errorMessage}`, { errorCode })

    if (errorCode === 401 || errorMessage?.includes("invalid_grant")) {
      return {
        success: false,
        error: "Calendar authentication failed. User needs to re-connect.",
        requiresReauth: true,
      }
    }

    if (errorCode === 403 || errorMessage?.includes("insufficientPermissions")) {
      return {
        success: false,
        error:
          "Calendar access not granted. User needs to re-authenticate with calendar permissions.",
        requiresReauth: true,
      }
    }

    return {
      success: false,
      error: errorMessage || `Failed to ${operation}`,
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
