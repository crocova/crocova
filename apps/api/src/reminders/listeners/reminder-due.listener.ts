import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"
import { ReminderType } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { EmailService } from "../../email/email.service"
import { REMINDER_EVENTS, ReminderDueEvent } from "../events/reminder.events"

@Injectable()
export class ReminderDueListener {
  constructor(
    @Inject(getLoggerToken(ReminderDueListener.name))
    private readonly logger: CrocovaLogger,
    private readonly emailService: EmailService
  ) {}

  @OnEvent(REMINDER_EVENTS.REMINDER_DUE)
  async handleReminderDue(event: ReminderDueEvent): Promise<void> {
    const reminderType = this.mapReminderType(event.reminderType)

    this.logger.log("Processing reminder due event", {
      reminderId: event.reminderId,
      interviewId: event.interviewId,
      reminderType: event.reminderType,
      recipientEmail: event.recipientEmail,
    })

    try {
      await this.emailService.sendInterviewReminder({
        to: event.recipientEmail,
        recipientName: event.recipientName,
        interviewTitle: event.interviewTitle,
        scheduledAt: event.scheduledAt,
        reminderType,
        meetingLink: event.meetingLink,
      })

      this.logger.log("Interview reminder email sent successfully", {
        reminderId: event.reminderId,
        recipientEmail: event.recipientEmail,
      })
    } catch (error) {
      this.logger.error("Failed to send interview reminder email", {
        reminderId: event.reminderId,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  private mapReminderType(reminderType: ReminderType): "24h" | "1h" | "15m" {
    switch (reminderType) {
      case ReminderType.REMINDER_24H:
        return "24h"
      case ReminderType.REMINDER_1H:
        return "1h"
      case ReminderType.REMINDER_15M:
        return "15m"
      default:
        return "24h"
    }
  }
}
