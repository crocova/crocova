"use client"

import React, { useCallback, useMemo, useState } from "react"

import { useTranslations } from "@/lib/i18n"

import { CalendarDayPopover } from "./calendar-day-popover"
import { CalendarEventPopover } from "./calendar-event-popover"
import { CalendarHeader } from "./calendar-header"
import { CalendarLegend } from "./calendar-legend"
import { CalendarMonthView } from "./calendar-month-view"
import { CalendarWeekView } from "./calendar-week-view"
import { DEFAULT_END_HOUR, DEFAULT_START_HOUR } from "./constants"
import type {
  CalendarInterview,
  CalendarInterviewer,
  CalendarView,
  InterviewCalendarProps,
} from "./types"
import { getNextMonth, getNextWeek, getPreviousMonth, getPreviousWeek } from "./utils"

export function InterviewCalendar({
  mode,
  view: controlledView,
  defaultView = "month",
  interviews = [],
  _availableSlots = [],
  _selectedSlot,
  _onSelectSlot,
  _interviewTitle,
  _interviewDuration,
  _onConfirmSelection,
  interviewers = [],
  selectedInterviewerIds: controlledSelectedIds,
  onFilterInterviewers,
  currentDate: controlledDate,
  onDateChange,
  onViewChange,
  startHour = DEFAULT_START_HOUR,
  endHour = DEFAULT_END_HOUR,
  _timezone,
  className = "",
}: InterviewCalendarProps) {
  const t = useTranslations()
  // Internal state (used when uncontrolled)
  const [internalDate, setInternalDate] = useState(() => new Date())
  const [internalView, setInternalView] = useState<CalendarView>(defaultView)
  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>([])

  // Use controlled or internal values
  const currentDate = controlledDate ?? internalDate
  const view = controlledView ?? internalView
  const selectedInterviewerIds = controlledSelectedIds ?? internalSelectedIds

  // Popover state
  const [dayPopover, setDayPopover] = useState<{
    date: Date
    interviews: CalendarInterview[]
  } | null>(null)
  const [eventPopover, setEventPopover] = useState<CalendarInterview | null>(null)

  // Derive interviewers from interviews if not provided
  const derivedInterviewers = useMemo<CalendarInterviewer[]>(() => {
    if (interviewers.length > 0) return interviewers

    const interviewerMap = new Map<string, CalendarInterviewer>()
    let colorIndex = 0

    interviews.forEach((interview) => {
      if (interview.interviewer && !interviewerMap.has(interview.interviewer.id)) {
        interviewerMap.set(interview.interviewer.id, {
          id: interview.interviewer.id,
          name: interview.interviewer.name,
          avatarUrl: interview.interviewer.avatarUrl,
          colorIndex: colorIndex++,
        })
      }
    })

    return Array.from(interviewerMap.values())
  }, [interviews, interviewers])

  // Assign color indices to interviews based on interviewer
  const interviewsWithColors = useMemo(() => {
    const interviewerColorMap = new Map<string, number>()
    derivedInterviewers.forEach((i) => interviewerColorMap.set(i.id, i.colorIndex))

    return interviews.map((interview) => ({
      ...interview,
      interviewer: interview.interviewer
        ? {
            ...interview.interviewer,
            colorIndex: interviewerColorMap.get(interview.interviewer.id) ?? 0,
          }
        : undefined,
    }))
  }, [interviews, derivedInterviewers])

  // Navigation handlers
  const handlePrevious = useCallback(() => {
    const newDate = view === "month" ? getPreviousMonth(currentDate) : getPreviousWeek(currentDate)
    if (onDateChange) {
      onDateChange(newDate)
    } else {
      setInternalDate(newDate)
    }
  }, [view, currentDate, onDateChange])

  const handleNext = useCallback(() => {
    const newDate = view === "month" ? getNextMonth(currentDate) : getNextWeek(currentDate)
    if (onDateChange) {
      onDateChange(newDate)
    } else {
      setInternalDate(newDate)
    }
  }, [view, currentDate, onDateChange])

  const handleViewChange = useCallback(
    (newView: CalendarView) => {
      if (onViewChange) {
        onViewChange(newView)
      } else {
        setInternalView(newView)
      }
    },
    [onViewChange]
  )

  const handleFilterInterviewers = useCallback(
    (ids: string[]) => {
      if (onFilterInterviewers) {
        onFilterInterviewers(ids)
      } else {
        setInternalSelectedIds(ids)
      }
    },
    [onFilterInterviewers]
  )

  // Day click handler (month view)
  const handleDayClick = useCallback((date: Date, dayInterviews: CalendarInterview[]) => {
    if (dayInterviews.length > 0) {
      setDayPopover({ date, interviews: dayInterviews })
    }
  }, [])

  // Interview click handler
  const handleInterviewClick = useCallback((interview: CalendarInterview) => {
    setEventPopover(interview)
    setDayPopover(null) // Close day popover if open
  }, [])

  // View week from day popover
  const handleViewWeek = useCallback(() => {
    if (dayPopover) {
      if (onDateChange) {
        onDateChange(dayPopover.date)
      } else {
        setInternalDate(dayPopover.date)
      }
      handleViewChange("week")
      setDayPopover(null)
    }
  }, [dayPopover, onDateChange, handleViewChange])

  // Toggle interviewer in legend
  const handleLegendToggle = useCallback(
    (id: string) => {
      const allSelected = selectedInterviewerIds.length === 0
      if (allSelected) {
        handleFilterInterviewers([id])
      } else if (selectedInterviewerIds.includes(id)) {
        const newIds = selectedInterviewerIds.filter((i) => i !== id)
        handleFilterInterviewers(newIds.length === 0 ? [] : newIds)
      } else {
        handleFilterInterviewers([...selectedInterviewerIds, id])
      }
    },
    [selectedInterviewerIds, handleFilterInterviewers]
  )

  // Join meeting handler
  const handleJoinMeeting = useCallback(() => {
    if (eventPopover?.meetingLink) {
      window.open(eventPopover.meetingLink, "_blank")
    }
  }, [eventPopover])

  return (
    <div className={`flex flex-col ${className}`}>
      {/* Header */}
      <CalendarHeader
        currentDate={currentDate}
        view={view}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onViewChange={handleViewChange}
        interviewers={mode === "view" ? derivedInterviewers : undefined}
        selectedInterviewerIds={mode === "view" ? selectedInterviewerIds : undefined}
        onFilterInterviewers={mode === "view" ? handleFilterInterviewers : undefined}
        showFilter={mode === "view" && derivedInterviewers.length > 1}
      />

      {/* Calendar View */}
      {mode === "view" && (
        <>
          {view === "month" ? (
            <CalendarMonthView
              currentDate={currentDate}
              interviews={interviewsWithColors}
              selectedInterviewerIds={selectedInterviewerIds}
              onDayClick={handleDayClick}
            />
          ) : (
            <CalendarWeekView
              currentDate={currentDate}
              interviews={interviewsWithColors}
              selectedInterviewerIds={selectedInterviewerIds}
              startHour={startHour}
              endHour={endHour}
              onInterviewClick={handleInterviewClick}
            />
          )}

          {/* Legend */}
          {derivedInterviewers.length > 0 && (
            <CalendarLegend
              interviewers={derivedInterviewers}
              selectedIds={selectedInterviewerIds}
              onToggle={handleLegendToggle}
            />
          )}
        </>
      )}

      {/* TODO: Select mode for applicant scheduling */}
      {mode === "select" && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center text-gray-500">
          {t("calendar.comingSoon")}
        </div>
      )}

      {/* Day Popover */}
      {dayPopover && (
        <CalendarDayPopover
          date={dayPopover.date}
          interviews={dayPopover.interviews}
          onClose={() => setDayPopover(null)}
          onViewWeek={handleViewWeek}
          onInterviewClick={handleInterviewClick}
        />
      )}

      {/* Event Popover */}
      {eventPopover && (
        <CalendarEventPopover
          interview={eventPopover}
          onClose={() => setEventPopover(null)}
          onJoinMeeting={eventPopover.meetingLink ? handleJoinMeeting : undefined}
        />
      )}
    </div>
  )
}

// Re-export types for external use
export type {
  CalendarInterview,
  CalendarInterviewer,
  CalendarView,
  InterviewCalendarProps,
  AvailableSlot,
} from "./types"
