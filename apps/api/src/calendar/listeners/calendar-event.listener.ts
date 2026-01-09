import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { SchedulingRepository } from "../../scheduling/repositories/scheduling.repository"
import {
  CALENDAR_EVENTS,
  InterviewCancelledForCalendarEvent,
  InterviewRescheduledForCalendarEvent,
  InterviewScheduledForCalendarEvent,
} from "../events/calendar.events"
import { GoogleCalendarService } from "../google-calendar.service"

/**
 * Calendar Event Listener
 *
 * Listens for interview scheduling events and creates/updates/deletes
 * Google Calendar events for interview participants.
 *
 * Calendar event creation is a side effect - failures don't block interview scheduling.
 * Each participant gets their own calendar event, allowing for individual updates.
 */
interface CalendarEventDetails {
  interviewId: string
  title: string
  description: string
  startTime: Date
  endTime: Date
  timezone: string
  attendees: Array<{ email: string; displayName?: string }>
  meetingLink?: string
}

interface ParticipantInfo {
  userId: string
  calendarEventId?: string | null
}

@Injectable()
export class CalendarEventListener {
  constructor(
    @Inject(getLoggerToken(CalendarEventListener.name))
    private readonly logger: CrocovaLogger,
    private readonly googleCalendarService: GoogleCalendarService,
    private readonly schedulingRepository: SchedulingRepository
  ) {}

  /**
   * Update existing calendar event or create new one for participant
   */
  private async updateOrCreateCalendarEvent(
    participant: ParticipantInfo,
    details: CalendarEventDetails
  ): Promise<void> {
    if (participant.calendarEventId) {
      // Update existing event
      const result = await this.googleCalendarService.updateEvent({
        userId: participant.userId,
        eventId: participant.calendarEventId,
        title: details.title,
        description: details.description,
        startTime: details.startTime,
        endTime: details.endTime,
        timezone: details.timezone,
        attendees: details.attendees,
        meetingLink: details.meetingLink,
      })

      if (result.success) {
        this.logger.log("Calendar event updated for participant", {
          interviewId: details.interviewId,
          userId: participant.userId,
          eventId: participant.calendarEventId,
        })
      } else {
        this.logger.warn("Failed to update calendar event for participant", {
          interviewId: details.interviewId,
          userId: participant.userId,
          error: result.error,
        })
      }
    } else {
      // Create new event
      const result = await this.googleCalendarService.createEvent({
        userId: participant.userId,
        title: details.title,
        description: details.description,
        startTime: details.startTime,
        endTime: details.endTime,
        timezone: details.timezone,
        attendees: details.attendees,
        meetingLink: details.meetingLink,
      })

      if (result.success && result.eventId) {
        await this.schedulingRepository.setCalendarEventId(
          details.interviewId,
          participant.userId,
          result.eventId
        )
        this.logger.log("Calendar event created for participant (reschedule)", {
          interviewId: details.interviewId,
          userId: participant.userId,
          eventId: result.eventId,
        })
      }
    }
  }

  /**
   * Handle interview scheduled event - create calendar events for all participants
   */
  @OnEvent(CALENDAR_EVENTS.INTERVIEW_SCHEDULED)
  async handleInterviewScheduled(event: InterviewScheduledForCalendarEvent): Promise<void> {
    this.logger.log("Creating calendar events for scheduled interview", {
      interviewId: event.interviewId,
      participantCount: event.participants.length,
      scheduledAt: event.scheduledAt.toISOString(),
    })

    const endTime = new Date(event.scheduledAt)
    endTime.setMinutes(endTime.getMinutes() + event.duration)

    // Build description with candidate and meeting info
    const description = this.buildEventDescription(event)

    // Build attendees list - only include interviewers, NOT the candidate
    // Including the candidate in each participant's event with sendUpdates: "all"
    // would spam the candidate with N invitation emails (one per interviewer)
    const attendees = event.participants
      .filter((p) => p.email) // Filter out participants without email
      .map((p) => ({ email: p.email, displayName: p.name }))

    // Create calendar event for each participant
    for (const participant of event.participants) {
      try {
        const result = await this.googleCalendarService.createEvent({
          userId: participant.userId,
          title: event.title,
          description,
          startTime: event.scheduledAt,
          endTime,
          timezone: event.timezone,
          attendees,
          meetingLink: event.meetingLink || undefined,
        })

        if (result.success && result.eventId) {
          // Store the calendar event ID for later updates/deletion
          await this.schedulingRepository.setCalendarEventId(
            event.interviewId,
            participant.userId,
            result.eventId
          )

          this.logger.log("Calendar event created for participant", {
            interviewId: event.interviewId,
            userId: participant.userId,
            eventId: result.eventId,
          })
        } else {
          this.logger.warn("Failed to create calendar event for participant", {
            interviewId: event.interviewId,
            userId: participant.userId,
            error: result.error,
            requiresReauth: result.requiresReauth,
          })
        }
      } catch (error) {
        // Log but don't fail - calendar events are non-critical
        this.logger.error("Error creating calendar event for participant", {
          interviewId: event.interviewId,
          userId: participant.userId,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }
  }

  /**
   * Handle interview rescheduled event - update existing calendar events
   */
  @OnEvent(CALENDAR_EVENTS.INTERVIEW_RESCHEDULED)
  async handleInterviewRescheduled(event: InterviewRescheduledForCalendarEvent): Promise<void> {
    this.logger.log("Updating calendar events for rescheduled interview", {
      interviewId: event.interviewId,
      oldScheduledAt: event.oldScheduledAt.toISOString(),
      newScheduledAt: event.newScheduledAt.toISOString(),
    })

    const endTime = new Date(event.newScheduledAt)
    endTime.setMinutes(endTime.getMinutes() + event.duration)

    const description = this.buildEventDescription({
      ...event,
      scheduledAt: event.newScheduledAt,
    })

    const attendees = event.participants
      .filter((p) => p.email)
      .map((p) => ({ email: p.email, displayName: p.name }))

    const eventDetails: CalendarEventDetails = {
      interviewId: event.interviewId,
      title: event.title,
      description,
      startTime: event.newScheduledAt,
      endTime,
      timezone: event.timezone,
      attendees,
      meetingLink: event.meetingLink || undefined,
    }

    for (const participant of event.participants) {
      try {
        await this.updateOrCreateCalendarEvent(participant, eventDetails)
      } catch (error) {
        this.logger.error("Error updating calendar event for participant", {
          interviewId: event.interviewId,
          userId: participant.userId,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }
  }

  /**
   * Handle interview cancelled event - delete calendar events
   */
  @OnEvent(CALENDAR_EVENTS.INTERVIEW_CANCELLED)
  async handleInterviewCancelled(event: InterviewCancelledForCalendarEvent): Promise<void> {
    this.logger.log("Deleting calendar events for cancelled interview", {
      interviewId: event.interviewId,
      participantCount: event.participants.length,
    })

    for (const participant of event.participants) {
      try {
        if (participant.calendarEventId) {
          const result = await this.googleCalendarService.deleteEvent({
            userId: participant.userId,
            eventId: participant.calendarEventId,
          })

          if (result.success) {
            this.logger.log("Calendar event deleted for participant", {
              interviewId: event.interviewId,
              userId: participant.userId,
              eventId: participant.calendarEventId,
            })
          } else {
            this.logger.warn("Failed to delete calendar event for participant", {
              interviewId: event.interviewId,
              userId: participant.userId,
              error: result.error,
            })
          }
        }
      } catch (error) {
        this.logger.error("Error deleting calendar event for participant", {
          interviewId: event.interviewId,
          userId: participant.userId,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }
  }

  /**
   * Build a descriptive event body for the calendar event
   */
  private buildEventDescription(event: {
    title: string
    description: string | null
    scheduledAt: Date
    candidateName: string
    candidateEmail: string
    meetingLink: string | null
    participants: Array<{ name: string; email: string }>
  }): string {
    const lines: string[] = []

    if (event.description) {
      lines.push(event.description)
      lines.push("")
    }

    lines.push(`Candidate: ${event.candidateName} (${event.candidateEmail})`)
    lines.push("")

    if (event.participants.length > 0) {
      lines.push("Interviewers:")
      for (const p of event.participants) {
        lines.push(`  • ${p.name} (${p.email})`)
      }
      lines.push("")
    }

    if (event.meetingLink) {
      lines.push(`Join Meeting: ${event.meetingLink}`)
    }

    return lines.join("\n")
  }
}
