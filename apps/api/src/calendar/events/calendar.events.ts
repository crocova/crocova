/**
 * Calendar Event Types
 *
 * Events emitted when interviews are scheduled, rescheduled, or cancelled.
 * CalendarEventListener subscribes to these events to create/update/delete
 * Google Calendar events for interview participants.
 */

export const CALENDAR_EVENTS = {
  INTERVIEW_SCHEDULED: "calendar.interview.scheduled",
  INTERVIEW_RESCHEDULED: "calendar.interview.rescheduled",
  INTERVIEW_CANCELLED: "calendar.interview.cancelled",
} as const

/**
 * Participant data for calendar event creation
 */
interface CalendarParticipant {
  id: string
  userId: string
  email: string
  name: string
  calendarEventId?: string | null
}

/**
 * Emitted when an interview is scheduled for the first time.
 * Creates calendar events for all participants.
 */
export class InterviewScheduledForCalendarEvent {
  constructor(
    public readonly interviewId: string,
    public readonly title: string,
    public readonly description: string | null,
    public readonly scheduledAt: Date,
    public readonly duration: number,
    public readonly timezone: string,
    public readonly meetingLink: string | null,
    public readonly candidateEmail: string,
    public readonly candidateName: string,
    public readonly participants: CalendarParticipant[],
    public readonly organizationId: string,
    public readonly bookingToken: string
  ) {}
}

/**
 * Emitted when an interview is rescheduled.
 * Updates existing calendar events for all participants.
 */
export class InterviewRescheduledForCalendarEvent {
  constructor(
    public readonly interviewId: string,
    public readonly title: string,
    public readonly description: string | null,
    public readonly newScheduledAt: Date,
    public readonly oldScheduledAt: Date,
    public readonly duration: number,
    public readonly timezone: string,
    public readonly meetingLink: string | null,
    public readonly candidateEmail: string,
    public readonly candidateName: string,
    public readonly participants: CalendarParticipant[],
    public readonly organizationId: string,
    public readonly bookingToken: string
  ) {}
}

/**
 * Emitted when an interview is cancelled.
 * Deletes calendar events for all participants.
 */
export class InterviewCancelledForCalendarEvent {
  constructor(
    public readonly interviewId: string,
    public readonly participants: CalendarParticipant[],
    public readonly organizationId: string
  ) {}
}
