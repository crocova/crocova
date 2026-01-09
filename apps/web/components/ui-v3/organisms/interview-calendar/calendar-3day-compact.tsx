"use client"

import React, { useMemo } from "react"

import { addDays, format, isSameDay, isToday, parseISO } from "date-fns"

import { Button } from "@/components/ui-v3/atoms/button"
import { cn } from "@/lib/utils"

import { getInterviewerColor } from "./constants"
import type { CalendarInterview, CalendarInterviewer } from "./types"
import { formatTimeInTimezone, getBrowserTimezone, getInterviewDuration } from "./utils"

interface Calendar3DayCompactProps {
  readonly currentDate: Date
  readonly interviews: CalendarInterview[]
  readonly interviewers: CalendarInterviewer[]
  readonly selectedInterviewerIds?: string[]
  readonly onInterviewClick?: (interview: CalendarInterview, event?: React.MouseEvent) => void
  readonly startHour?: number
  readonly endHour?: number
  readonly timezone?: string
}

const HOUR_HEIGHT = 48 // Between day and week height

export function Calendar3DayCompact({
  currentDate,
  interviews,
  // interviewers - currently unused, available for future enhancements
  selectedInterviewerIds,
  onInterviewClick,
  startHour = 0,
  endHour = 24,
  timezone,
}: Calendar3DayCompactProps) {
  const effectiveTimezone = timezone ?? getBrowserTimezone()
  // Get 3 days starting from current date
  const threeDays = useMemo(() => {
    return Array.from({ length: 3 }, (_, i) => addDays(currentDate, i))
  }, [currentDate])

  // Generate time slots
  const timeSlots = Array.from({ length: endHour - startHour }, (_, i) => startHour + i)

  // Filter interviews
  const filteredInterviews = useMemo(() => {
    if (!selectedInterviewerIds || selectedInterviewerIds.length === 0) {
      return interviews
    }
    return interviews.filter(
      (interview) =>
        interview.interviewer && selectedInterviewerIds.includes(interview.interviewer.id)
    )
  }, [interviews, selectedInterviewerIds])

  // Group interviews by day
  const interviewsByDay = useMemo(() => {
    const grouped = new Map<string, CalendarInterview[]>()
    threeDays.forEach((day) => {
      const dayKey = format(day, "yyyy-MM-dd")
      grouped.set(
        dayKey,
        filteredInterviews.filter((interview) => isSameDay(parseISO(interview.startTime), day))
      )
    })
    return grouped
  }, [threeDays, filteredInterviews])

  // Current time indicator
  const now = new Date()
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()
  const showCurrentTime = currentHour >= startHour && currentHour < endHour
  const currentTimeTop = showCurrentTime
    ? ((currentHour - startHour) * 60 + currentMinute) * (HOUR_HEIGHT / 60)
    : 0

  // Day labels
  const getDayLabel = (day: Date, index: number): string => {
    if (isToday(day)) return "Today"
    if (index === 1 && isToday(addDays(day, -1))) return "Tomorrow"
    return format(day, "EEE")
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white">
      {/* Day Headers */}
      <div className="grid shrink-0 grid-cols-[56px_repeat(3,1fr)] border-b border-gray-100/50">
        <div className="border-r border-gray-100/50" /> {/* Empty corner */}
        {threeDays.map((day, index) => {
          const isCurrentDay = isToday(day)
          const dayLabel = getDayLabel(day, index)

          return (
            <div
              key={day.toISOString()}
              className={cn(
                "border-r border-gray-100/50 px-2 py-2.5 text-center last:border-r-0",
                isCurrentDay && "bg-primary/10"
              )}
            >
              <div
                className={cn(
                  "text-xs font-medium tracking-wide uppercase",
                  isCurrentDay ? "text-primary" : "text-gray-400"
                )}
              >
                {dayLabel}
              </div>
              <div
                className={cn(
                  "mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-all",
                  isCurrentDay && "bg-primary text-white shadow-sm",
                  !isCurrentDay && "text-gray-900"
                )}
              >
                {format(day, "d")}
              </div>
            </div>
          )
        })}
      </div>

      {/* Time Grid */}
      <div className="relative flex-1 overflow-y-auto">
        <div className="grid grid-cols-[56px_repeat(3,1fr)]">
          {/* Time Labels Column */}
          <div className="sticky left-0 z-10 bg-white/90">
            {timeSlots.map((hour) => (
              <div
                key={hour}
                className="relative border-r border-b border-gray-100/50 pr-2 text-right"
                style={{ height: HOUR_HEIGHT }}
              >
                <span className="absolute -top-2 right-2 bg-white px-0.5 text-[11px] font-medium text-gray-400">
                  {formatHour(hour)}
                </span>
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {threeDays.map((day, _dayIndex) => {
            const dayKey = format(day, "yyyy-MM-dd")
            const dayInterviews = interviewsByDay.get(dayKey) || []
            const isCurrentDay = isToday(day)

            return (
              <div
                key={day.toISOString()}
                className={cn(
                  "relative border-r border-gray-100/50 last:border-r-0",
                  isCurrentDay && "bg-primary/5"
                )}
              >
                {/* Hour grid lines */}
                {timeSlots.map((hour) => (
                  <div
                    key={hour}
                    className="border-b border-gray-100/50"
                    style={{ height: HOUR_HEIGHT }}
                  />
                ))}

                {/* Current time indicator */}
                {isCurrentDay && showCurrentTime && (
                  <div
                    className="absolute right-0 left-0 z-20 flex items-center"
                    style={{ top: currentTimeTop }}
                  >
                    <div className="-ml-1 h-2.5 w-2.5 rounded-full bg-red-500 shadow-sm" />
                    <div className="h-0.5 flex-1 bg-red-500" />
                  </div>
                )}

                {/* Interview Events */}
                {dayInterviews.map((interview) => (
                  <EventBlock
                    key={interview.id}
                    interview={interview}
                    startHour={startHour}
                    hourHeight={HOUR_HEIGHT}
                    onClick={(e) => onInterviewClick?.(interview, e)}
                    timezone={effectiveTimezone}
                  />
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

interface EventBlockProps {
  readonly interview: CalendarInterview
  readonly startHour: number
  readonly hourHeight: number
  readonly onClick?: (event: React.MouseEvent) => void
  readonly timezone: string
}

function EventBlock({ interview, startHour, hourHeight, onClick, timezone }: EventBlockProps) {
  const startTime = parseISO(interview.startTime)
  const duration = getInterviewDuration(interview)

  // Calculate position
  const startMinutes = startTime.getHours() * 60 + startTime.getMinutes()
  const offsetMinutes = startMinutes - startHour * 60
  const topPosition = (offsetMinutes / 60) * hourHeight
  const height = Math.max((duration / 60) * hourHeight - 2, 20)

  // Color
  const colorIndex = interview.interviewer?.colorIndex || 0
  const color = getInterviewerColor(colorIndex)

  // Status
  const isCancelled = interview.status === "CANCELLED"
  const isCompleted = interview.status === "COMPLETED"

  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={cn(
        "group absolute right-0.5 left-0.5 overflow-hidden rounded-md px-1.5 py-0.5 text-left transition-all duration-150",
        "hover:z-10 hover:scale-[1.02] hover:shadow-md",
        color.bg,
        `border-l-[3px] ${color.border}`,
        isCancelled && "line-through opacity-40",
        isCompleted && "opacity-70"
      )}
      style={{ top: topPosition, height }}
      title={`${interview.title}\n${formatTimeInTimezone(interview.startTime, timezone)} - ${formatTimeInTimezone(interview.endTime, timezone)}\n${interview.interviewer?.name || "Unassigned"}`}
    >
      <div className={cn("truncate text-[11px] leading-tight font-semibold", color.text)}>
        {interview.title}
      </div>
      {height >= 34 && (
        <div className="truncate text-[10px] leading-tight text-gray-500">
          {formatTimeInTimezone(interview.startTime, timezone)}
        </div>
      )}
      {height >= 48 && interview.interviewer && (
        <div className="truncate text-[9px] leading-tight text-gray-400">
          {interview.interviewer.name}
        </div>
      )}
    </Button>
  )
}

function formatHour(hour: number): string {
  if (hour === 0) return "12a"
  if (hour === 12) return "12p"
  if (hour < 12) return `${hour}a`
  return `${hour - 12}p`
}
