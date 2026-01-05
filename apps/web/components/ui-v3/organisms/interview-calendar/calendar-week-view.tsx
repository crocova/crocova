"use client"

import React from "react"

import { parseISO } from "date-fns"

import { Button } from "@/components/ui-v3/atoms/button"

import { DEFAULT_END_HOUR, DEFAULT_START_HOUR, getInterviewerColor } from "./constants"
import type { CalendarInterview, WeekDayData } from "./types"
import {
  formatTime,
  getInterviewDuration,
  getInterviewsForDay,
  getTimeSlots,
  getWeekDays,
} from "./utils"

interface CalendarWeekViewProps {
  readonly currentDate: Date
  readonly interviews: CalendarInterview[]
  readonly selectedInterviewerIds?: string[]
  readonly startHour?: number
  readonly endHour?: number
  readonly onInterviewClick?: (interview: CalendarInterview) => void
}

export function CalendarWeekView({
  currentDate,
  interviews,
  selectedInterviewerIds,
  startHour = DEFAULT_START_HOUR,
  endHour = DEFAULT_END_HOUR,
  onInterviewClick,
}: CalendarWeekViewProps) {
  const weekDays = getWeekDays(currentDate)
  const timeSlots = getTimeSlots(startHour, endHour)
  const hourHeight = 60 // pixels per hour

  // Filter interviews based on selected interviewers
  const filteredInterviews =
    selectedInterviewerIds && selectedInterviewerIds.length > 0
      ? interviews.filter(
          (interview) =>
            interview.interviewer && selectedInterviewerIds.includes(interview.interviewer.id)
        )
      : interviews

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      {/* Header with day names */}
      <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-gray-200 bg-gray-50">
        <div className="border-r border-gray-200" /> {/* Empty corner cell */}
        {weekDays.map((day) => (
          <DayHeader key={day.date.toISOString()} day={day} />
        ))}
      </div>

      {/* Time grid */}
      <div className="relative grid grid-cols-[60px_repeat(7,1fr)]">
        {/* Time labels column */}
        <div className="border-r border-gray-200">
          {timeSlots.map((slot) => (
            <div
              key={slot.hour}
              className="relative border-b border-gray-100 text-right"
              style={{ height: hourHeight }}
            >
              <span className="absolute -top-2.5 right-2 bg-white px-1 text-xs text-gray-500">
                {slot.label}
              </span>
            </div>
          ))}
        </div>

        {/* Day columns */}
        {weekDays.map((day, dayIndex) => (
          <DayColumn
            key={day.date.toISOString()}
            day={day}
            interviews={getInterviewsForDay(filteredInterviews, day.date)}
            timeSlots={timeSlots}
            hourHeight={hourHeight}
            startHour={startHour}
            isLastColumn={dayIndex === 6}
            onInterviewClick={onInterviewClick}
          />
        ))}
      </div>
    </div>
  )
}

interface DayHeaderProps {
  readonly day: WeekDayData
}

function DayHeader({ day }: DayHeaderProps) {
  return (
    <div
      className={`border-r border-gray-200 px-2 py-3 text-center last:border-r-0 ${
        day.isWeekend ? "bg-gray-100/50" : ""
      }`}
    >
      <div
        className={`text-xs font-medium uppercase ${day.isWeekend ? "text-gray-400" : "text-gray-500"}`}
      >
        {day.dayName}
      </div>
      <div
        className={`mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${day.isToday ? "bg-primary text-white" : ""} ${!day.isToday && !day.isWeekend ? "text-gray-900" : ""} ${!day.isToday && day.isWeekend ? "text-gray-400" : ""} `}
      >
        {day.dayNumber}
      </div>
    </div>
  )
}

interface DayColumnProps {
  readonly day: WeekDayData
  readonly interviews: CalendarInterview[]
  readonly timeSlots: { hour: number; minute: number; label: string }[]
  readonly hourHeight: number
  readonly startHour: number
  readonly isLastColumn: boolean
  readonly onInterviewClick?: (interview: CalendarInterview) => void
}

function DayColumn({
  day,
  interviews,
  timeSlots,
  hourHeight,
  startHour,
  isLastColumn,
  onInterviewClick,
}: DayColumnProps) {
  return (
    <div
      className={`relative ${!isLastColumn ? "border-r border-gray-200" : ""} ${
        day.isWeekend ? "bg-gray-50/30" : ""
      }`}
    >
      {/* Hour grid lines */}
      {timeSlots.map((slot) => (
        <div key={slot.hour} className="border-b border-gray-100" style={{ height: hourHeight }} />
      ))}

      {/* Interview events - positioned absolutely */}
      {interviews.map((interview) => (
        <InterviewBlock
          key={interview.id}
          interview={interview}
          hourHeight={hourHeight}
          startHour={startHour}
          onClick={() => onInterviewClick?.(interview)}
        />
      ))}
    </div>
  )
}

interface InterviewBlockProps {
  readonly interview: CalendarInterview
  readonly hourHeight: number
  readonly startHour: number
  readonly onClick?: () => void
}

function InterviewBlock({ interview, hourHeight, startHour, onClick }: InterviewBlockProps) {
  const startTime = parseISO(interview.startTime)
  const duration = getInterviewDuration(interview)

  // Calculate position and height
  const startMinutes = startTime.getHours() * 60 + startTime.getMinutes()
  const startOffset = startMinutes - startHour * 60
  const topPosition = (startOffset / 60) * hourHeight
  const height = (duration / 60) * hourHeight

  // Get interviewer color
  const colorIndex = interview.interviewer?.colorIndex || 0
  const color = getInterviewerColor(colorIndex)

  // Status-based styling
  const isCancelled = interview.status === "CANCELLED"
  const isCompleted = interview.status === "COMPLETED"

  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={`absolute right-1 left-1 overflow-hidden rounded-md border-l-4 px-2 py-1 text-left transition-all ${color.bg} ${color.border} ${color.bgHover} ${isCancelled ? "line-through opacity-50" : ""} ${isCompleted ? "opacity-80" : ""} `}
      style={{
        top: topPosition,
        height: Math.max(height - 2, 20), // Min height for visibility
      }}
      title={`${interview.title} - ${interview.interviewer?.name || "Unassigned"}`}
    >
      <div className={`truncate text-xs font-medium ${color.text}`}>{interview.title}</div>
      {height >= 40 && (
        <div className="truncate text-[10px] text-gray-600">
          {formatTime(interview.startTime)} - {formatTime(interview.endTime)}
        </div>
      )}
      {height >= 55 && interview.applicant && (
        <div className="truncate text-[10px] text-gray-500">
          {"→"} {interview.applicant.name}
        </div>
      )}
    </Button>
  )
}
