import type { InterviewFormat, InterviewStatus } from "@/types/interview-template"

// Calendar view modes
export type CalendarView = "day" | "3day" | "week" | "month"

// Calendar usage mode
export type CalendarMode = "view" | "select"

// Interviewer with color assignment
export interface CalendarInterviewer {
  id: string
  name: string
  avatarUrl?: string
  colorIndex: number
}

// Interview event for calendar display
export interface CalendarInterview {
  id: string
  title: string
  startTime: string // ISO datetime
  endTime: string // ISO datetime
  status: InterviewStatus
  interviewer?: {
    id: string
    name: string
    avatarUrl?: string
    colorIndex: number
    title?: string // Job title (e.g., "Staff Engineer")
  }
  applicant?: {
    id?: string
    name: string
    email?: string
    avatarUrl?: string
  }
  format: InterviewFormat
  meetingLink?: string
  description?: string // Interview purpose/notes
  location?: string // Physical location for IN_PERSON

  // Enhanced fields for professional popover
  interviewType?: string // "Technical", "Behavioral", "Culture Fit", etc.
  jobPosition?: string // Position candidate is applying for
  jobPositionId?: string // Link to job posting
  candidateProfileUrl?: string // Link to candidate profile
  feedbackUrl?: string // Link to feedback/scorecard
  rescheduleUrl?: string // Link to reschedule page
}

// Available slot for selection (applicant mode)
export interface AvailableSlot {
  id: string
  startTime: string
  endTime: string
  interviewerId?: string
  interviewerName?: string
}

// Calendar props
export interface InterviewCalendarProps {
  // Mode
  readonly mode: CalendarMode
  readonly view?: CalendarView
  readonly defaultView?: CalendarView

  // Data (view mode)
  readonly interviews?: CalendarInterview[]

  // Data (select mode)
  readonly _availableSlots?: AvailableSlot[]
  readonly _selectedSlot?: AvailableSlot | null
  readonly _onSelectSlot?: (slot: AvailableSlot) => void

  // Selection mode config
  readonly _interviewTitle?: string
  readonly _interviewDuration?: number
  readonly _onConfirmSelection?: () => void

  // Filtering (view mode)
  readonly interviewers?: CalendarInterviewer[]
  readonly selectedInterviewerIds?: string[]
  readonly onFilterInterviewers?: (ids: string[]) => void

  // Navigation
  readonly currentDate?: Date
  readonly onDateChange?: (date: Date) => void
  readonly onViewChange?: (view: CalendarView) => void

  // Config
  readonly startHour?: number
  readonly endHour?: number
  readonly _timezone?: string

  // Class name
  readonly className?: string
}

// Day cell data
export interface DayData {
  date: Date
  isCurrentMonth: boolean
  isToday: boolean
  isWeekend: boolean
  interviews: CalendarInterview[]
}

// Week day data
export interface WeekDayData {
  date: Date
  dayName: string
  dayNumber: number
  isToday: boolean
  isWeekend: boolean
}

// Time slot for week view
export interface TimeSlot {
  hour: number
  minute: number
  label: string
}
