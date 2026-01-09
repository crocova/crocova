import { Inject, Injectable } from "@nestjs/common"
import { ReminderRecipientType, ReminderType } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { ReminderRepository } from "../repositories/reminder.repository"

// Time offsets before interview (in milliseconds)
const REMINDER_OFFSETS: Record<ReminderType, number> = {
  [ReminderType.REMINDER_24H]: 24 * 60 * 60 * 1000, // 24 hours
  [ReminderType.REMINDER_1H]: 1 * 60 * 60 * 1000, // 1 hour
  [ReminderType.REMINDER_15M]: 15 * 60 * 1000, // 15 minutes
}

@Injectable()
export class ReminderSchedulerService {
  constructor(
    @Inject(getLoggerToken(ReminderSchedulerService.name))
    private readonly logger: CrocovaLogger,
    private readonly reminderRepository: ReminderRepository
  ) {}

  /**
   * Schedule all reminders for a newly scheduled interview
   */
  async scheduleRemindersForInterview(data: {
    interviewId: string
    scheduledAt: Date
    candidateEmail: string
    participantEmails: string[]
  }): Promise<number> {
    const { interviewId, scheduledAt, candidateEmail, participantEmails } = data

    const remindersToCreate: {
      interviewId: string
      reminderType: ReminderType
      scheduledFor: Date
      recipientEmail: string
      recipientType: ReminderRecipientType
    }[] = []

    // Create reminders for each type
    for (const reminderType of Object.keys(REMINDER_OFFSETS) as ReminderType[]) {
      const offset = REMINDER_OFFSETS[reminderType]
      const scheduledFor = new Date(scheduledAt.getTime() - offset)

      // Only create if the reminder time is in the future
      if (scheduledFor > new Date()) {
        // Reminder for candidate
        remindersToCreate.push({
          interviewId,
          reminderType,
          scheduledFor,
          recipientEmail: candidateEmail,
          recipientType: ReminderRecipientType.CANDIDATE,
        })

        // Reminders for interviewers
        for (const email of participantEmails) {
          remindersToCreate.push({
            interviewId,
            reminderType,
            scheduledFor,
            recipientEmail: email,
            recipientType: ReminderRecipientType.INTERVIEWER,
          })
        }
      }
    }

    if (remindersToCreate.length === 0) {
      this.logger.log("No reminders to schedule (interview too soon)", {
        interviewId,
        scheduledAt,
      })
      return 0
    }

    const count = await this.reminderRepository.createMany(remindersToCreate)

    this.logger.log("Reminders scheduled for interview", {
      interviewId,
      scheduledAt,
      reminderCount: count,
    })

    return count
  }

  /**
   * Update reminders when an interview is rescheduled
   */
  async handleReschedule(
    interviewId: string,
    oldScheduledAt: Date,
    newScheduledAt: Date
  ): Promise<void> {
    await this.reminderRepository.updateScheduledTimeForInterview(
      interviewId,
      oldScheduledAt,
      newScheduledAt
    )

    this.logger.log("Reminders updated for rescheduled interview", {
      interviewId,
      oldScheduledAt,
      newScheduledAt,
    })
  }

  /**
   * Cancel all reminders when an interview is cancelled
   */
  async cancelReminders(interviewId: string): Promise<void> {
    await this.reminderRepository.cancelRemindersForInterview(interviewId)

    this.logger.log("Reminders cancelled for interview", { interviewId })
  }
}
