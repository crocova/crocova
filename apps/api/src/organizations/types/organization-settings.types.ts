/**
 * Reminder settings for the organization
 * These are the global default settings for interview reminders
 */
export interface ReminderSettingsDto {
  /** Whether reminders are enabled globally */
  enabled: boolean
  /** List of reminder times before the interview */
  reminders: { hoursBefore: number }[]
  /** Who receives reminders */
  recipients: {
    candidates: boolean
    interviewers: boolean
  }
  /** Quiet hours configuration (optional) */
  quietHours?: {
    enabled: boolean
    startHour: number // 0-23
    endHour: number // 0-23
  }
}

/**
 * Default reminder settings used when organization has no custom settings
 */
export const DEFAULT_REMINDER_SETTINGS: ReminderSettingsDto = {
  enabled: true,
  reminders: [
    { hoursBefore: 24 }, // 24 hours before
    { hoursBefore: 2 }, // 2 hours before
    { hoursBefore: 0.25 }, // 15 minutes before
  ],
  recipients: {
    candidates: true,
    interviewers: true,
  },
  quietHours: {
    enabled: false,
    startHour: 22, // 10 PM
    endHour: 7, // 7 AM
  },
}

/**
 * Full organization settings object stored in the settings JSON field
 */
export interface OrganizationSettingsDto {
  reminders?: ReminderSettingsDto
  // Add other settings sections here as needed
}
