"use client"

import React, { useMemo } from "react"

import { format, isSameDay, isToday, parseISO } from "date-fns"

import { Button } from "@/components/ui-v3/atoms/button"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { getInterviewerColor } from "./constants"
import type { CalendarInterview, CalendarInterviewer } from "./types"
import { formatTimeInTimezone, getBrowserTimezone, getInterviewDuration } from "./utils"

interface CalendarDayCompactProps {
  readonly currentDate: Date
  readonly interviews: CalendarInterview[]
  readonly interviewers: CalendarInterviewer[]
  readonly selectedInterviewerIds?: string[]
  readonly onInterviewClick?: (interview: CalendarInterview, event?: React.MouseEvent) => void
  readonly startHour?: number
  readonly endHour?: number
  readonly timezone?: string
}

const HOUR_HEIGHT = 52 // Slightly taller than week view for single day

export function CalendarDayCompact({
  currentDate,
  interviews,
  // interviewers - currently unused, available for future enhancements
  selectedInterviewerIds,
  onInterviewClick,
  startHour = 0,
  endHour = 24,
  timezone,
}: CalendarDayCompactProps) {
  const t = useTranslations()
  const effectiveTimezone = timezone ?? getBrowserTimezone()
  // Generate time slots
  const timeSlots = Array.from({ length: endHour - startHour }, (_, i) => startHour + i)

  // Filter interviews for current date
  const filteredInterviews = useMemo(() => {
    let result = interviews.filter((interview) =>
      isSameDay(parseISO(interview.startTime), currentDate)
    )

    if (selectedInterviewerIds && selectedInterviewerIds.length > 0) {
      result = result.filter(
        (interview) =>
          interview.interviewer && selectedInterviewerIds.includes(interview.interviewer.id)
      )
    }

    return result
  }, [interviews, currentDate, selectedInterviewerIds])

  // Current time indicator
  const now = new Date()
  const currentHour = now.getHours()
  const currentMinute = now.getMinutes()
  const showCurrentTime = isToday(currentDate) && currentHour >= startHour && currentHour < endHour
  const currentTimeTop = showCurrentTime
    ? ((currentHour - startHour) * 60 + currentMinute) * (HOUR_HEIGHT / 60)
    : 0

  const isCurrentDay = isToday(currentDate)
  const dayName = format(currentDate, "EEEE")
  const dayNumber = format(currentDate, "d")
  const monthName = format(currentDate, "MMMM")

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white">
      {/* Day Header */}
      <div className="shrink-0 border-b border-gray-100/50 px-4 py-3">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold transition-all",
              isCurrentDay
                ? "bg-primary shadow-primary/20 text-white shadow-lg"
                : "bg-gray-100 text-gray-700"
            )}
          >
            {dayNumber}
          </div>
          <div>
            <div
              className={cn(
                "text-sm font-semibold",
                isCurrentDay ? "text-primary" : "text-gray-900"
              )}
            >
              {dayName}
            </div>
            <div className="text-xs text-gray-500">{monthName}</div>
          </div>
        </div>
      </div>

      {/* Time Grid */}
      <div className="relative flex-1 overflow-y-auto">
        <div className="grid grid-cols-[60px_1fr]">
          {/* Time Labels Column */}
          <div className="sticky left-0 z-10 bg-white/90">
            {timeSlots.map((hour) => (
              <div
                key={hour}
                className="relative border-r border-b border-gray-100/50 pr-2 text-right"
                style={{ height: HOUR_HEIGHT }}
              >
                <span className="absolute -top-2 right-2 bg-white px-0.5 text-xs font-medium text-gray-400">
                  {formatHour(hour)}
                </span>
              </div>
            ))}
          </div>

          {/* Events Column */}
          <div className="relative">
            {/* Hour grid lines */}
            {timeSlots.map((hour) => (
              <div
                key={hour}
                className="border-b border-gray-100/50"
                style={{ height: HOUR_HEIGHT }}
              />
            ))}

            {/* Current time indicator */}
            {showCurrentTime && (
              <div
                className="absolute right-0 left-0 z-20 flex items-center"
                style={{ top: currentTimeTop }}
              >
                <div className="-ml-1.5 h-3 w-3 rounded-full bg-red-500 shadow-sm" />
                <div className="h-0.5 flex-1 bg-red-500" />
              </div>
            )}

            {/* Interview Events */}
            {filteredInterviews.map((interview) => (
              <EventBlock
                key={interview.id}
                interview={interview}
                startHour={startHour}
                hourHeight={HOUR_HEIGHT}
                onClick={(e) => onInterviewClick?.(interview, e)}
                timezone={effectiveTimezone}
              />
            ))}

            {/* Empty state */}
            {filteredInterviews.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-sm text-gray-400">{t("calendar.noInterviews")}</p>
              </div>
            )}
          </div>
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
  const height = Math.max((duration / 60) * hourHeight - 4, 24)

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
        "group absolute right-2 left-2 overflow-hidden rounded-lg px-3 py-1.5 text-left transition-all duration-150",
        "hover:z-10 hover:scale-[1.02] hover:shadow-lg",
        color.bg,
        `border-l-4 ${color.border}`,
        isCancelled && "line-through opacity-40",
        isCompleted && "opacity-70"
      )}
      style={{ top: topPosition, height }}
      title={`${interview.title}\n${formatTimeInTimezone(interview.startTime, timezone)} - ${formatTimeInTimezone(interview.endTime, timezone)}\n${interview.interviewer?.name || "Unassigned"}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className={cn("truncate text-sm leading-tight font-semibold", color.text)}>
            {interview.title}
          </div>
          {height >= 36 && (
            <div className="mt-0.5 truncate text-xs text-gray-500">
              {formatTimeInTimezone(interview.startTime, timezone)} -{" "}
              {formatTimeInTimezone(interview.endTime, timezone)}
            </div>
          )}
          {height >= 52 && interview.interviewer && (
            <div className="mt-0.5 truncate text-xs text-gray-400">
              {interview.interviewer.name}
            </div>
          )}
        </div>
        {interview.applicant && height >= 44 && (
          <div className="shrink-0 text-right">
            <div className="truncate text-xs font-medium text-gray-600">
              {interview.applicant.name}
            </div>
          </div>
        )}
      </div>
    </Button>
  )
}

function formatHour(hour: number): string {
  if (hour === 0) return "12 AM"
  if (hour === 12) return "12 PM"
  if (hour < 12) return `${hour} AM`
  return `${hour - 12} PM`
}
