import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  InterviewCancelledForRemindersEvent,
  InterviewRescheduledForRemindersEvent,
  InterviewScheduledForRemindersEvent,
  REMINDER_EVENTS,
} from "../events/reminder.events"
import { ReminderSchedulerService } from "../services/reminder-scheduler.service"

@Injectable()
export class InterviewScheduledListener {
  constructor(
    @Inject(getLoggerToken(InterviewScheduledListener.name))
    private readonly logger: CrocovaLogger,
    private readonly reminderScheduler: ReminderSchedulerService
  ) {}

  @OnEvent(REMINDER_EVENTS.INTERVIEW_SCHEDULED)
  async handleInterviewScheduled(event: InterviewScheduledForRemindersEvent): Promise<void> {
    this.logger.log("Handling interview scheduled event for reminders", {
      interviewId: event.interviewId,
      scheduledAt: event.scheduledAt,
      organizationId: event.organizationId,
      hasCustomReminders: !!event.customReminders,
    })

    try {
      await this.reminderScheduler.scheduleRemindersForInterview({
        interviewId: event.interviewId,
        scheduledAt: event.scheduledAt,
        candidateEmail: event.candidateEmail,
        participantEmails: event.participantEmails,
        customReminders: event.customReminders,
        organizationId: event.organizationId,
      })
    } catch (error) {
      this.logger.error("Failed to schedule reminders", {
        interviewId: event.interviewId,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  @OnEvent(REMINDER_EVENTS.INTERVIEW_RESCHEDULED)
  async handleInterviewRescheduled(event: InterviewRescheduledForRemindersEvent): Promise<void> {
    this.logger.log("Handling interview rescheduled event for reminders", {
      interviewId: event.interviewId,
      oldScheduledAt: event.oldScheduledAt,
      newScheduledAt: event.newScheduledAt,
    })

    try {
      await this.reminderScheduler.handleReschedule(
        event.interviewId,
        event.oldScheduledAt,
        event.newScheduledAt
      )
    } catch (error) {
      this.logger.error("Failed to update reminders for rescheduled interview", {
        interviewId: event.interviewId,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  @OnEvent(REMINDER_EVENTS.INTERVIEW_CANCELLED)
  async handleInterviewCancelled(event: InterviewCancelledForRemindersEvent): Promise<void> {
    this.logger.log("Handling interview cancelled event for reminders", {
      interviewId: event.interviewId,
    })

    try {
      await this.reminderScheduler.cancelReminders(event.interviewId)
    } catch (error) {
      this.logger.error("Failed to cancel reminders for interview", {
        interviewId: event.interviewId,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }
}
