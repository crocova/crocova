import { ReminderType } from "@prisma/client"

export const REMINDER_EVENTS = {
  INTERVIEW_SCHEDULED: "reminder.interview.scheduled",
  INTERVIEW_RESCHEDULED: "reminder.interview.rescheduled",
  INTERVIEW_CANCELLED: "reminder.interview.cancelled",
  REMINDER_DUE: "reminder.due",
} as const

export class InterviewScheduledForRemindersEvent {
  constructor(
    public readonly interviewId: string,
    public readonly scheduledAt: Date,
    public readonly candidateEmail: string,
    public readonly candidateName: string,
    public readonly participantEmails: string[],
    public readonly organizationId: string,
    public readonly customReminders?: { hoursBefore: number }[]
  ) {}
}

export class InterviewRescheduledForRemindersEvent {
  constructor(
    public readonly interviewId: string,
    public readonly newScheduledAt: Date,
    public readonly oldScheduledAt: Date
  ) {}
}

export class InterviewCancelledForRemindersEvent {
  constructor(public readonly interviewId: string) {}
}

export class ReminderDueEvent {
  constructor(
    public readonly reminderId: string,
    public readonly interviewId: string,
    public readonly reminderType: ReminderType,
    public readonly recipientEmail: string,
    public readonly recipientName: string,
    public readonly scheduledAt: Date,
    public readonly interviewTitle: string,
    public readonly meetingLink: string | null
  ) {}
}
