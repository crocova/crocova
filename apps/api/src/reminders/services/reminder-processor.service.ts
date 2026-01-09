import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common"
import { EventEmitter2 } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { SchedulingRepository } from "../../scheduling/repositories/scheduling.repository"
import { REMINDER_EVENTS, ReminderDueEvent } from "../events/reminder.events"
import { ReminderRepository } from "../repositories/reminder.repository"

@Injectable()
export class ReminderProcessorService implements OnModuleInit, OnModuleDestroy {
  private isProcessing = false
  private intervalId: NodeJS.Timeout | null = null

  constructor(
    @Inject(getLoggerToken(ReminderProcessorService.name))
    private readonly logger: CrocovaLogger,
    private readonly reminderRepository: ReminderRepository,
    private readonly schedulingRepository: SchedulingRepository,
    private readonly eventEmitter: EventEmitter2
  ) {}

  onModuleInit(): void {
    // Start processing reminders every minute
    this.intervalId = setInterval(() => {
      this.processDueReminders().catch((err) => {
        this.logger.error("Error in reminder processing interval", {
          error: err instanceof Error ? err.message : String(err),
        })
      })
    }, 60 * 1000) // Every minute

    this.logger.log("Reminder processor started")
  }

  onModuleDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.logger.log("Reminder processor stopped")
  }

  /**
   * Process due reminders - runs every minute
   */
  async processDueReminders(): Promise<void> {
    // Prevent concurrent processing
    if (this.isProcessing) {
      this.logger.debug("Reminder processing already in progress, skipping")
      return
    }

    this.isProcessing = true

    try {
      const dueReminders = await this.reminderRepository.findDueReminders(50)

      if (dueReminders.length === 0) {
        return
      }

      this.logger.log("Processing due reminders", { count: dueReminders.length })

      for (const reminder of dueReminders) {
        try {
          await this.processReminder(reminder.id, reminder.interviewId)
        } catch (error) {
          this.logger.error("Failed to process reminder", {
            reminderId: reminder.id,
            error: error instanceof Error ? error.message : String(error),
          })
        }
      }
    } finally {
      this.isProcessing = false
    }
  }

  private async processReminder(reminderId: string, interviewId: string): Promise<void> {
    // Get full interview details
    const interview = await this.schedulingRepository.findById(interviewId)

    if (!interview) {
      this.logger.warn("Interview not found for reminder", { reminderId, interviewId })
      await this.reminderRepository.markAsFailed(reminderId, "Interview not found")
      return
    }

    if (!interview.scheduledAt) {
      this.logger.warn("Interview has no scheduled time", { reminderId, interviewId })
      await this.reminderRepository.markAsFailed(reminderId, "Interview has no scheduled time")
      return
    }

    // Get reminder details
    const reminder = await this.reminderRepository.findById(reminderId)
    if (!reminder) {
      this.logger.warn("Reminder not found", { reminderId })
      return
    }

    // Determine recipient name
    let recipientName = reminder.recipientEmail
    if (reminder.recipientEmail === interview.candidateEmail) {
      recipientName = interview.candidateName
    } else {
      const participant = interview.participants.find(
        (p) => p.user.email === reminder.recipientEmail
      )
      if (participant) {
        recipientName = participant.user.name || participant.user.email
      }
    }

    // Emit event for email sending
    this.eventEmitter.emit(
      REMINDER_EVENTS.REMINDER_DUE,
      new ReminderDueEvent(
        reminderId,
        interviewId,
        reminder.reminderType,
        reminder.recipientEmail,
        recipientName,
        interview.scheduledAt,
        interview.title,
        interview.meetingLink
      )
    )

    // Mark as sent (the actual email sending is handled by listener)
    await this.reminderRepository.markAsSent(reminderId)

    this.logger.log("Reminder processed", {
      reminderId,
      interviewId,
      recipientEmail: reminder.recipientEmail,
      reminderType: reminder.reminderType,
    })
  }
}
