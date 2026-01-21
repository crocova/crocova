import { Inject, Injectable } from "@nestjs/common"
import { ReminderRecipientType, ReminderType } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { OrganizationsService } from "../../organizations/services/organizations.service"
import { DEFAULT_REMINDER_SETTINGS } from "../../organizations/types/organization-settings.types"
import { ReminderRepository } from "../repositories/reminder.repository"

// Map hours to ReminderType for database storage
function hoursToReminderType(hoursBefore: number): ReminderType {
  if (hoursBefore >= 24) return ReminderType.REMINDER_24H
  if (hoursBefore >= 1) return ReminderType.REMINDER_1H
  return ReminderType.REMINDER_15M
}

interface ReminderConfig {
  reminders: { hoursBefore: number }[]
  recipients: { candidates: boolean; interviewers: boolean }
}

interface ReminderToCreate {
  interviewId: string
  reminderType: ReminderType
  scheduledFor: Date
  recipientEmail: string
  recipientType: ReminderRecipientType
}

@Injectable()
export class ReminderSchedulerService {
  constructor(
    @Inject(getLoggerToken(ReminderSchedulerService.name))
    private readonly logger: CrocovaLogger,
    private readonly reminderRepository: ReminderRepository,
    private readonly organizationsService: OrganizationsService
  ) {}

  /**
   * Get reminder configuration with priority:
   * 1. Custom reminders from template (if provided)
   * 2. Organization settings (if organizationId provided)
   * 3. System defaults
   * Returns null if reminders are disabled for the organization
   */
  private async getRemindersConfig(
    interviewId: string,
    customReminders?: { hoursBefore: number }[],
    organizationId?: string
  ): Promise<ReminderConfig | null> {
    const defaultRecipients = { candidates: true, interviewers: true }

    if (customReminders && customReminders.length > 0) {
      this.logger.log("Using custom reminders from template", {
        interviewId,
        reminderCount: customReminders.length,
      })
      return { reminders: customReminders, recipients: defaultRecipients }
    }

    if (organizationId) {
      return this.getOrganizationRemindersConfig(interviewId, organizationId)
    }

    this.logger.log("Using default reminder settings", {
      interviewId,
      reminderCount: DEFAULT_REMINDER_SETTINGS.reminders.length,
    })
    return { reminders: DEFAULT_REMINDER_SETTINGS.reminders, recipients: defaultRecipients }
  }

  /**
   * Fetch and process organization reminder settings
   */
  private async getOrganizationRemindersConfig(
    interviewId: string,
    organizationId: string
  ): Promise<ReminderConfig | null> {
    try {
      const orgSettings = await this.organizationsService.getReminderSettings(organizationId)

      if (!orgSettings.enabled) {
        this.logger.log("Reminders disabled for organization", { organizationId, interviewId })
        return null
      }

      this.logger.log("Using organization reminder settings", {
        interviewId,
        organizationId,
        reminderCount: orgSettings.reminders.length,
        recipients: orgSettings.recipients,
      })

      return { reminders: orgSettings.reminders, recipients: orgSettings.recipients }
    } catch (error) {
      this.logger.warn("Failed to fetch org reminder settings, using defaults", {
        organizationId,
        interviewId,
        error: error instanceof Error ? error.message : String(error),
      })
      return {
        reminders: DEFAULT_REMINDER_SETTINGS.reminders,
        recipients: { candidates: true, interviewers: true },
      }
    }
  }

  /**
   * Build the list of reminders to create based on config and recipients
   */
  private buildRemindersToCreate(
    interviewId: string,
    scheduledAt: Date,
    candidateEmail: string,
    participantEmails: string[],
    config: ReminderConfig
  ): ReminderToCreate[] {
    const reminders: ReminderToCreate[] = []
    const now = new Date()

    for (const reminder of config.reminders) {
      const offset = reminder.hoursBefore * 60 * 60 * 1000
      const scheduledFor = new Date(scheduledAt.getTime() - offset)
      const reminderType = hoursToReminderType(reminder.hoursBefore)

      if (scheduledFor <= now) continue

      if (config.recipients.candidates) {
        reminders.push({
          interviewId,
          reminderType,
          scheduledFor,
          recipientEmail: candidateEmail,
          recipientType: ReminderRecipientType.CANDIDATE,
        })
      }

      if (config.recipients.interviewers) {
        for (const email of participantEmails) {
          reminders.push({
            interviewId,
            reminderType,
            scheduledFor,
            recipientEmail: email,
            recipientType: ReminderRecipientType.INTERVIEWER,
          })
        }
      }
    }

    return reminders
  }

  /**
   * Schedule all reminders for a newly scheduled interview
   * Priority: customReminders (from template) > organization settings > system defaults
   * @param data.customReminders - Optional custom reminders from template (overrides org settings)
   * @param data.organizationId - Organization ID to fetch settings from (optional)
   */
  async scheduleRemindersForInterview(data: {
    interviewId: string
    scheduledAt: Date
    candidateEmail: string
    participantEmails: string[]
    customReminders?: { hoursBefore: number }[]
    organizationId?: string
  }): Promise<number> {
    const {
      interviewId,
      scheduledAt,
      candidateEmail,
      participantEmails,
      customReminders,
      organizationId,
    } = data

    const config = await this.getRemindersConfig(interviewId, customReminders, organizationId)
    if (!config) return 0

    const remindersToCreate = this.buildRemindersToCreate(
      interviewId,
      scheduledAt,
      candidateEmail,
      participantEmails,
      config
    )

    if (remindersToCreate.length === 0) {
      this.logger.log("No reminders to schedule (interview too soon or recipients disabled)", {
        interviewId,
        scheduledAt,
        recipients: config.recipients,
      })
      return 0
    }

    const count = await this.reminderRepository.createMany(remindersToCreate)

    this.logger.log("Reminders scheduled for interview", {
      interviewId,
      scheduledAt,
      reminderCount: count,
      recipients: config.recipients,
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
