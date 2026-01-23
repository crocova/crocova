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
import { IcsCalendarInviteService } from "../services/ics-calendar-invite.service"

/**
 * ICS Calendar Invite Listener
 *
 * Listens for interview scheduling events and sends ICS calendar invites
 * to all participants via email. This ensures the meeting appears in
 * their calendars (Outlook, Apple Calendar, Google Calendar, etc.)
 * without requiring manual "Add to Calendar" clicks.
 *
 * ICS invites are sent as email attachments and inline calendar data,
 * making them compatible with most email clients.
 */
@Injectable()
export class IcsCalendarInviteListener {
  constructor(
    @Inject(getLoggerToken(IcsCalendarInviteListener.name))
    private readonly logger: CrocovaLogger,
    private readonly icsService: IcsCalendarInviteService,
    private readonly schedulingRepository: SchedulingRepository
  ) {}

  /**
   * Handle interview scheduled event - send initial ICS invites
   */
  @OnEvent(CALENDAR_EVENTS.INTERVIEW_SCHEDULED)
  async handleInterviewScheduled(event: InterviewScheduledForCalendarEvent): Promise<void> {
    this.logger.log("Sending ICS calendar invites for scheduled interview", {
      interviewId: event.interviewId,
      participantCount: event.participants.length,
      candidateEmail: event.candidateEmail,
    })

    try {
      // Get the full interview data to access journeyExecutionId
      const interview = await this.schedulingRepository.findById(event.interviewId)

      await this.icsService.sendInterviewInvites({
        interviewId: event.interviewId,
        title: event.title,
        description: event.description,
        scheduledAt: event.scheduledAt,
        duration: event.duration,
        timezone: event.timezone,
        meetingLink: event.meetingLink,
        candidateEmail: event.candidateEmail,
        candidateName: event.candidateName,
        participants: event.participants.map((p) => ({
          email: p.email,
          name: p.name,
          userId: p.userId,
        })),
        organizationId: event.organizationId,
        journeyExecutionId: interview?.journeyExecutionId || null,
        sequence: 0,
        method: "REQUEST",
        bookingToken: event.bookingToken,
      })

      this.logger.log("ICS calendar invites sent for scheduled interview", {
        interviewId: event.interviewId,
      })
    } catch (error) {
      // Non-blocking: log but don't fail the scheduling
      this.logger.error("Failed to send ICS invites for scheduled interview", {
        interviewId: event.interviewId,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      })
    }
  }

  /**
   * Handle interview rescheduled event - send updated ICS invites
   */
  @OnEvent(CALENDAR_EVENTS.INTERVIEW_RESCHEDULED)
  async handleInterviewRescheduled(event: InterviewRescheduledForCalendarEvent): Promise<void> {
    this.logger.log("Sending updated ICS calendar invites for rescheduled interview", {
      interviewId: event.interviewId,
      oldScheduledAt: event.oldScheduledAt.toISOString(),
      newScheduledAt: event.newScheduledAt.toISOString(),
    })

    try {
      // Get the full interview data to access journeyExecutionId and rescheduleCount
      const interview = await this.schedulingRepository.findById(event.interviewId)

      // Use rescheduleCount as sequence number for proper calendar updates
      const sequence = interview?.rescheduleCount || 1

      await this.icsService.sendInterviewInvites({
        interviewId: event.interviewId,
        title: event.title,
        description: event.description,
        scheduledAt: event.newScheduledAt,
        duration: event.duration,
        timezone: event.timezone,
        meetingLink: event.meetingLink,
        candidateEmail: event.candidateEmail,
        candidateName: event.candidateName,
        participants: event.participants.map((p) => ({
          email: p.email,
          name: p.name,
          userId: p.userId,
        })),
        organizationId: event.organizationId,
        journeyExecutionId: interview?.journeyExecutionId || null,
        sequence,
        method: "REQUEST",
        bookingToken: event.bookingToken,
      })

      this.logger.log("Updated ICS calendar invites sent for rescheduled interview", {
        interviewId: event.interviewId,
        sequence,
      })
    } catch (error) {
      // Non-blocking: log but don't fail the rescheduling
      this.logger.error("Failed to send ICS invites for rescheduled interview", {
        interviewId: event.interviewId,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      })
    }
  }

  /**
   * Handle interview cancelled event - send cancellation ICS
   */
  @OnEvent(CALENDAR_EVENTS.INTERVIEW_CANCELLED)
  async handleInterviewCancelled(event: InterviewCancelledForCalendarEvent): Promise<void> {
    this.logger.log("Sending cancellation ICS for cancelled interview", {
      interviewId: event.interviewId,
      participantCount: event.participants.length,
    })

    try {
      // Get the full interview data for cancellation details
      const interview = await this.schedulingRepository.findById(event.interviewId)

      if (!interview) {
        this.logger.warn("Interview not found for cancellation ICS", {
          interviewId: event.interviewId,
        })
        return
      }

      // Can only send cancellation if interview was previously scheduled
      if (!interview.scheduledAt) {
        this.logger.debug("Interview was never scheduled, skipping cancellation ICS", {
          interviewId: event.interviewId,
        })
        return
      }

      // Use rescheduleCount + 1 as the sequence for cancellation
      const sequence = (interview.rescheduleCount || 0) + 1

      await this.icsService.sendInterviewInvites({
        interviewId: event.interviewId,
        title: interview.title,
        description: interview.description,
        scheduledAt: interview.scheduledAt,
        duration: interview.duration,
        timezone: interview.timezone || "UTC",
        meetingLink: interview.meetingLink,
        candidateEmail: interview.candidateEmail,
        candidateName: interview.candidateName,
        participants: event.participants.map((p) => ({
          email: p.email,
          name: p.name,
          userId: p.userId,
        })),
        organizationId: event.organizationId,
        journeyExecutionId: interview.journeyExecutionId,
        sequence,
        method: "CANCEL",
      })

      this.logger.log("Cancellation ICS sent for cancelled interview", {
        interviewId: event.interviewId,
      })
    } catch (error) {
      // Non-blocking: log but don't fail the cancellation
      this.logger.error("Failed to send cancellation ICS", {
        interviewId: event.interviewId,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      })
    }
  }
}
