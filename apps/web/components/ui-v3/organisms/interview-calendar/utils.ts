import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  getDay,
  isSameDay,
  isSameMonth,
  isToday,
  isWeekend,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns"

import type { CalendarInterview, DayData, TimeSlot, WeekDayData } from "./types"

/**
 * Get all days to display in month view (includes days from prev/next months to fill grid)
 */
export function getMonthDays(date: Date, interviews: CalendarInterview[]): DayData[] {
  const monthStart = startOfMonth(date)
  const monthEnd = endOfMonth(date)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 }) // Monday start
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })

  const days: DayData[] = []
  let currentDay = calendarStart

  while (currentDay <= calendarEnd) {
    const dayInterviews = interviews.filter((interview) =>
      isSameDay(parseISO(interview.startTime), currentDay)
    )

    days.push({
      date: currentDay,
      isCurrentMonth: isSameMonth(currentDay, date),
      isToday: isToday(currentDay),
      isWeekend: isWeekend(currentDay),
      interviews: dayInterviews,
    })

    currentDay = addDays(currentDay, 1)
  }

  return days
}

/**
 * Get days for week view
 */
export function getWeekDays(date: Date): WeekDayData[] {
  const weekStart = startOfWeek(date, { weekStartsOn: 1 }) // Monday start
  const days: WeekDayData[] = []

  for (let i = 0; i < 7; i++) {
    const day = addDays(weekStart, i)
    days.push({
      date: day,
      dayName: format(day, "EEE"),
      dayNumber: parseInt(format(day, "d")),
      isToday: isToday(day),
      isWeekend: isWeekend(day),
    })
  }

  return days
}

/**
 * Get time slots for a day
 */
export function getTimeSlots(startHour: number, endHour: number): TimeSlot[] {
  const slots: TimeSlot[] = []

  for (let hour = startHour; hour < endHour; hour++) {
    slots.push({
      hour,
      minute: 0,
      label: formatHour(hour),
    })
  }

  return slots
}

/**
 * Format hour as 12-hour time
 */
export function formatHour(hour: number): string {
  if (hour === 0) return "12 AM"
  if (hour === 12) return "12 PM"
  if (hour < 12) return `${hour} AM`
  return `${hour - 12} PM`
}

/**
 * Format time from ISO string
 */
export function formatTime(isoString: string): string {
  const date = parseISO(isoString)
  return format(date, "h:mm a")
}

/**
 * Format time from ISO string in a specific timezone
 */
export function formatTimeInTimezone(isoString: string, timezoneCode: string): string {
  const date = new Date(isoString)
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: timezoneCode,
  }).format(date)
}

/**
 * Get GMT offset display string (e.g., "GMT-5", "UTC", "GMT+3")
 */
export function getGmtOffset(timezoneCode: string): string {
  const now = new Date()
  const offset = new Intl.DateTimeFormat("en-US", {
    timeZone: timezoneCode,
    timeZoneName: "shortOffset",
  })
    .formatToParts(now)
    .find((p) => p.type === "timeZoneName")?.value

  return offset ?? "UTC"
}

/**
 * Get browser's default timezone
 */
export function getBrowserTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}

/**
 * Format date for display
 */
export function formatDateFull(date: Date): string {
  return format(date, "EEEE, MMMM d")
}

/**
 * Format date short
 */
export function formatDateShort(date: Date): string {
  return format(date, "MMM d")
}

/**
 * Format month and year
 */
export function formatMonthYear(date: Date): string {
  return format(date, "MMMM yyyy")
}

/**
 * Format week range
 */
export function formatWeekRange(date: Date): string {
  const weekStart = startOfWeek(date, { weekStartsOn: 1 })
  const weekEnd = addDays(weekStart, 4) // Just show Mon-Fri

  const startMonth = format(weekStart, "MMMM")
  const endMonth = format(weekEnd, "MMMM")
  const year = format(weekStart, "yyyy")

  if (startMonth === endMonth) {
    return `${startMonth} ${format(weekStart, "d")} - ${format(weekEnd, "d")}, ${year}`
  }

  return `${format(weekStart, "MMM d")} - ${format(weekEnd, "MMM d")}, ${year}`
}

/**
 * Navigate to previous month
 */
export function getPreviousMonth(date: Date): Date {
  return subMonths(date, 1)
}

/**
 * Navigate to next month
 */
export function getNextMonth(date: Date): Date {
  return addMonths(date, 1)
}

/**
 * Navigate to previous week
 */
export function getPreviousWeek(date: Date): Date {
  return addDays(date, -7)
}

/**
 * Navigate to next week
 */
export function getNextWeek(date: Date): Date {
  return addDays(date, 7)
}

/**
 * Get interviews for a specific day
 */
export function getInterviewsForDay(
  interviews: CalendarInterview[],
  date: Date
): CalendarInterview[] {
  return interviews.filter((interview) => isSameDay(parseISO(interview.startTime), date))
}

/**
 * Get interviews for a specific time slot
 */
export function getInterviewsForTimeSlot(
  interviews: CalendarInterview[],
  date: Date,
  hour: number
): CalendarInterview[] {
  return interviews.filter((interview) => {
    const interviewDate = parseISO(interview.startTime)
    return isSameDay(interviewDate, date) && interviewDate.getHours() === hour
  })
}

/**
 * Calculate interview duration in minutes
 */
export function getInterviewDuration(interview: CalendarInterview): number {
  const start = parseISO(interview.startTime)
  const end = parseISO(interview.endTime)
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60))
}

/**
 * Get day of week index (0 = Monday in our calendar)
 */
export function getDayIndex(date: Date): number {
  const day = getDay(date)
  // Convert Sunday (0) to 6, and shift others down by 1
  return day === 0 ? 6 : day - 1
}

/**
 * Check if a date is in the past
 */
export function isPastDate(date: Date): boolean {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date < today
}

/**
 * Group interviews by interviewer
 */
export function groupInterviewsByInterviewer(
  interviews: CalendarInterview[]
): Map<string, CalendarInterview[]> {
  const grouped = new Map<string, CalendarInterview[]>()

  interviews.forEach((interview) => {
    const interviewerId = interview.interviewer?.id || "unassigned"
    const existing = grouped.get(interviewerId) || []
    grouped.set(interviewerId, [...existing, interview])
  })

  return grouped
}
