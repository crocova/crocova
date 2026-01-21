/**
 * Reminder time configuration
 */
export interface ReminderTime {
  hoursBefore: number
}

/**
 * Recipients configuration for reminders
 */
export interface ReminderRecipients {
  candidates: boolean
  interviewers: boolean
}

/**
 * Quiet hours configuration
 */
export interface QuietHours {
  enabled: boolean
  startHour: number // 0-23
  endHour: number // 0-23
}

/**
 * Full reminder settings for an organization
 */
export interface ReminderSettings {
  enabled: boolean
  reminders: ReminderTime[]
  recipients: ReminderRecipients
  quietHours?: QuietHours
  // Message templates
  candidateMessageTemplate?: string
  interviewerMessageTemplate?: string
}

/**
 * Variable definition for message templates
 */
export interface ReminderVariableDefinition {
  key: string
  label: string
  category: string
}

/**
 * Available variables for reminder message templates
 */
export const REMINDER_VARIABLES: ReminderVariableDefinition[] = [
  { key: "candidateName", label: "Candidate's name", category: "Candidate" },
  { key: "interviewDate", label: "Interview date", category: "Interview" },
  { key: "interviewTime", label: "Interview time", category: "Interview" },
  { key: "jobTitle", label: "Job position title", category: "Job" },
  { key: "companyName", label: "Company name", category: "Company" },
  { key: "meetingLink", label: "Video meeting link", category: "Interview" },
]

/**
 * Default message template for candidates
 */
export const DEFAULT_CANDIDATE_MESSAGE = `<p>Hi {{candidateName}},</p><p>This is a reminder about your upcoming interview for <strong>{{jobTitle}}</strong> scheduled for {{interviewDate}} at {{interviewTime}}.</p><p>Best regards,<br>{{companyName}}</p>`

/**
 * Default message template for interviewers
 */
export const DEFAULT_INTERVIEWER_MESSAGE = `<p>Hi,</p><p>This is a reminder that you have an interview with <strong>{{candidateName}}</strong> for the {{jobTitle}} position on {{interviewDate}} at {{interviewTime}}.</p>`

/**
 * Preset reminder times for the UI
 */
export const PRESET_REMINDERS: { hoursBefore: number; label: string }[] = [
  { hoursBefore: 24, label: "24 hours before" },
  { hoursBefore: 2, label: "2 hours before" },
  { hoursBefore: 1, label: "1 hour before" },
  { hoursBefore: 0.25, label: "15 minutes before" },
]

/**
 * Default reminder settings
 */
export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabled: true,
  reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }, { hoursBefore: 0.25 }],
  recipients: {
    candidates: true,
    interviewers: true,
  },
  quietHours: {
    enabled: false,
    startHour: 22,
    endHour: 7,
  },
}

/**
 * Format hours to a human-readable string
 */
export function formatReminderTime(hoursBefore: number): string {
  if (hoursBefore >= 24) {
    const days = Math.floor(hoursBefore / 24)
    return days === 1 ? "1 day before" : `${days} days before`
  }
  if (hoursBefore >= 1) {
    const hours = Math.floor(hoursBefore)
    return hours === 1 ? "1 hour before" : `${hours} hours before`
  }
  const minutes = Math.round(hoursBefore * 60)
  return minutes === 1 ? "1 minute before" : `${minutes} minutes before`
}
