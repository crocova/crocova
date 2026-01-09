"use client"

import React, { useCallback, useMemo, useState } from "react"

import { addDays, addMonths, format, isSameDay, subDays, subMonths } from "date-fns"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../../atoms/button"
import { Dropdown } from "../../atoms/dropdown"
import { Heading } from "../../atoms/heading"
import { ChevronLeftIcon, ChevronRightIcon } from "../../atoms/icons"
import { Calendar3DayCompact } from "./calendar-3day-compact"
import { CalendarDayCompact } from "./calendar-day-compact"
import { CalendarMiniMonth } from "./calendar-mini-month"
import { CalendarWeekCompact } from "./calendar-week-compact"
import { EventPopover } from "./event-popover"
import type { CalendarInterview, CalendarInterviewer, CalendarView } from "./types"
import { formatMonthYear, formatWeekRange, getBrowserTimezone, getGmtOffset } from "./utils"

interface CalendarCompactProps {
  readonly interviews: CalendarInterview[]
  readonly interviewers?: CalendarInterviewer[]
  readonly defaultView?: CalendarView
  readonly className?: string
  readonly onInterviewClick?: (interview: CalendarInterview) => void
  readonly selectedInterviewerIds?: string[]
  // Event action callbacks
  readonly onEditInterview?: (interview: CalendarInterview) => void
  readonly onDeleteInterview?: (interview: CalendarInterview) => void
  readonly onEmailAttendees?: (interview: CalendarInterview) => void
  readonly onRescheduleInterview?: (interview: CalendarInterview) => void
  readonly onViewCandidateProfile?: (interview: CalendarInterview) => void
  readonly onAddFeedback?: (interview: CalendarInterview) => void
}

interface SelectedState {
  interview: CalendarInterview
  date: Date
  anchorRect: DOMRect | null
}

export function CalendarCompact({
  interviews,
  interviewers = [],
  defaultView = "week", // Week is now the default
  className = "",
  // onInterviewClick - not used, component has internal handling
  selectedInterviewerIds: externalSelectedIds,
  // Event action callbacks
  onEditInterview,
  onDeleteInterview,
  onEmailAttendees,
  onRescheduleInterview,
  onViewCandidateProfile,
  onAddFeedback,
}: CalendarCompactProps) {
  const t = useTranslations()
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [view, setView] = useState<CalendarView>(defaultView)
  const [selectedInterview, setSelectedInterview] = useState<SelectedState | null>(null)
  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>([])
  const [selectedTimezone, setSelectedTimezone] = useState(() => getBrowserTimezone())

  // Common timezones ordered from GMT- to GMT+ (west to east)
  const timezoneOptions = useMemo(
    () => [
      // GMT- (Americas, west to east)
      { value: "Pacific/Honolulu", label: `Honolulu (${getGmtOffset("Pacific/Honolulu")})` },
      {
        value: "America/Los_Angeles",
        label: `Los Angeles (${getGmtOffset("America/Los_Angeles")})`,
      },
      { value: "America/Denver", label: `Denver (${getGmtOffset("America/Denver")})` },
      { value: "America/Chicago", label: `Chicago (${getGmtOffset("America/Chicago")})` },
      { value: "America/New_York", label: `New York (${getGmtOffset("America/New_York")})` },
      { value: "America/Sao_Paulo", label: `São Paulo (${getGmtOffset("America/Sao_Paulo")})` },
      // GMT+0
      { value: "UTC", label: `UTC (${getGmtOffset("UTC")})` },
      { value: "Europe/London", label: `London (${getGmtOffset("Europe/London")})` },
      // GMT+ (Europe → Asia → Pacific)
      { value: "Europe/Paris", label: `Paris (${getGmtOffset("Europe/Paris")})` },
      { value: "Europe/Berlin", label: `Berlin (${getGmtOffset("Europe/Berlin")})` },
      { value: "Asia/Dubai", label: `Dubai (${getGmtOffset("Asia/Dubai")})` },
      { value: "Asia/Kolkata", label: `Mumbai (${getGmtOffset("Asia/Kolkata")})` },
      { value: "Asia/Singapore", label: `Singapore (${getGmtOffset("Asia/Singapore")})` },
      { value: "Asia/Shanghai", label: `Shanghai (${getGmtOffset("Asia/Shanghai")})` },
      { value: "Asia/Tokyo", label: `Tokyo (${getGmtOffset("Asia/Tokyo")})` },
      { value: "Australia/Sydney", label: `Sydney (${getGmtOffset("Australia/Sydney")})` },
    ],
    []
  )

  // Use external IDs if provided, otherwise use internal state
  const selectedInterviewerIds = externalSelectedIds ?? internalSelectedIds
  const setSelectedInterviewerIds = useMemo(
    () => (externalSelectedIds ? () => {} : setInternalSelectedIds),
    [externalSelectedIds]
  )

  // Derive interviewers from interviews if not provided
  // IMPORTANT: Preserve original colorIndex from interview data to maintain consistency
  const derivedInterviewers = useMemo<CalendarInterviewer[]>(() => {
    if (interviewers.length > 0) return interviewers

    const interviewerMap = new Map<string, CalendarInterviewer>()

    interviews.forEach((interview) => {
      if (interview.interviewer && !interviewerMap.has(interview.interviewer.id)) {
        interviewerMap.set(interview.interviewer.id, {
          id: interview.interviewer.id,
          name: interview.interviewer.name,
          avatarUrl: interview.interviewer.avatarUrl,
          colorIndex: interview.interviewer.colorIndex ?? 0, // Preserve original color
        })
      }
    })

    return Array.from(interviewerMap.values())
  }, [interviews, interviewers])

  // Use interviews with their original colors (no remapping needed when colors come from source)
  const interviewsWithColors = useMemo(() => {
    // If external interviewers prop was provided, apply their color indices
    if (interviewers.length > 0) {
      const interviewerColorMap = new Map<string, number>()
      derivedInterviewers.forEach((i) => interviewerColorMap.set(i.id, i.colorIndex))

      return interviews.map((interview) => ({
        ...interview,
        interviewer: interview.interviewer
          ? {
              ...interview.interviewer,
              colorIndex:
                interviewerColorMap.get(interview.interviewer.id) ??
                interview.interviewer.colorIndex ??
                0,
            }
          : undefined,
      }))
    }

    // Otherwise, interviews already have correct colorIndex from generation
    return interviews
  }, [interviews, interviewers, derivedInterviewers])

  // Navigation
  const handlePrevious = useCallback(() => {
    setCurrentDate((prev) => {
      switch (view) {
        case "day":
          return subDays(prev, 1)
        case "3day":
          return subDays(prev, 3)
        case "week":
          return subDays(prev, 7)
        case "month":
          return subMonths(prev, 1)
        default:
          return subDays(prev, 7)
      }
    })
    setSelectedInterview(null)
  }, [view])

  const handleNext = useCallback(() => {
    setCurrentDate((prev) => {
      switch (view) {
        case "day":
          return addDays(prev, 1)
        case "3day":
          return addDays(prev, 3)
        case "week":
          return addDays(prev, 7)
        case "month":
          return addMonths(prev, 1)
        default:
          return addDays(prev, 7)
      }
    })
    setSelectedInterview(null)
  }, [view])

  const handleToday = useCallback(() => {
    setCurrentDate(new Date())
    setSelectedInterview(null)
  }, [])

  // View toggle
  const handleViewChange = useCallback((newView: CalendarView) => {
    setView(newView)
    setSelectedInterview(null)
  }, [])

  // Interview click (from week view) - captures position for popover
  const handleInterviewClick = useCallback(
    (interview: CalendarInterview, event?: React.MouseEvent) => {
      const anchorRect = event ? (event.currentTarget as HTMLElement).getBoundingClientRect() : null
      setSelectedInterview((prev) => {
        if (prev?.interview.id === interview.id) return null
        return { interview, date: new Date(interview.startTime), anchorRect }
      })
    },
    []
  )

  // Day click (from month view) - shows first interview of that day
  const handleDayClick = useCallback(
    (date: Date, dayInterviews: CalendarInterview[], event?: React.MouseEvent) => {
      if (dayInterviews.length === 0) return
      const anchorRect = event ? (event.currentTarget as HTMLElement).getBoundingClientRect() : null
      // For month view, we'll show popover for first interview of that day
      setSelectedInterview((prev) => {
        if (prev && isSameDay(prev.date, date)) return null
        return { interview: dayInterviews[0], date, anchorRect }
      })
    },
    []
  )

  // Close detail
  const handleCloseDetail = useCallback(() => {
    setSelectedInterview(null)
  }, [])

  // Filter toggle
  const handleFilterInterviewer = useCallback(
    (id: string) => {
      setSelectedInterviewerIds((prev) => {
        if (prev.length === 0) return [id]
        if (prev.includes(id)) {
          const newIds = prev.filter((i) => i !== id)
          return newIds
        }
        return [...prev, id]
      })
    },
    [setSelectedInterviewerIds]
  )

  // Title based on view
  const getTitle = () => {
    switch (view) {
      case "day":
        return format(currentDate, "EEEE, MMM d")
      case "3day":
        return `${format(currentDate, "MMM d")} - ${format(addDays(currentDate, 2), "d")}`
      case "week":
        return formatWeekRange(currentDate)
      case "month":
        return formatMonthYear(currentDate)
      default:
        return formatWeekRange(currentDate)
    }
  }
  const title = getTitle()

  return (
    <div
      className={cn(
        "flex flex-col rounded-sm border border-gray-200 bg-white shadow-sm",
        className
      )}
    >
      {/* Header with Navigation + View Toggle */}
      <div className="flex shrink-0 items-center justify-between border-b border-gray-200 px-4 py-3">
        {/* Left: Navigation */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            onClick={handlePrevious}
            className="hover:bg-primary/10 hover:text-primary rounded-lg p-1.5 text-gray-400 transition-all active:scale-95"
            title={t("calendar.previous")}
          >
            <ChevronLeftIcon size="sm" />
          </Button>

          <Button
            variant="ghost"
            onClick={handleToday}
            className="rounded-lg px-2 py-1 text-xs font-medium text-gray-500 transition-all hover:bg-gray-100 hover:text-gray-700"
          >
            {t("calendar.today")}
          </Button>

          <Button
            variant="ghost"
            onClick={handleNext}
            className="hover:bg-primary/10 hover:text-primary rounded-lg p-1.5 text-gray-400 transition-all active:scale-95"
            title={t("calendar.next")}
          >
            <ChevronRightIcon size="sm" />
          </Button>

          <Heading level={3} className="text-primary ml-2 text-base font-semibold">
            {title}
          </Heading>
        </div>

        {/* Right: Timezone Selector + View Toggle */}
        <div className="flex items-center gap-3">
          {/* Timezone Selector */}
          <Dropdown
            options={timezoneOptions}
            value={selectedTimezone}
            onChange={setSelectedTimezone}
            size="sm"
            className="w-[180px]"
            fullWidth
          />

          {/* View Toggle */}
          <div className="flex rounded-lg border border-gray-200 bg-gray-50/50 p-0.5">
            <Button
              variant="ghost"
              onClick={() => handleViewChange("day")}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition-all",
                view === "day"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              {t("calendar.day")}
            </Button>
            <Button
              variant="ghost"
              onClick={() => handleViewChange("3day")}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition-all",
                view === "3day"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              {t("calendar.threeDays")}
            </Button>
            <Button
              variant="ghost"
              onClick={() => handleViewChange("week")}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition-all",
                view === "week"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              {t("calendar.week")}
            </Button>
            <Button
              variant="ghost"
              onClick={() => handleViewChange("month")}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition-all",
                view === "month"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              {t("calendar.month")}
            </Button>
          </div>
        </div>
      </div>

      {/* Calendar Views - flex-1 to fill remaining height, scrollable */}
      <div className="min-h-0 flex-1 overflow-hidden">
        {view === "day" && (
          <CalendarDayCompact
            currentDate={currentDate}
            interviews={interviewsWithColors}
            interviewers={derivedInterviewers}
            selectedInterviewerIds={selectedInterviewerIds}
            onInterviewClick={handleInterviewClick}
            timezone={selectedTimezone}
          />
        )}

        {view === "3day" && (
          <Calendar3DayCompact
            currentDate={currentDate}
            interviews={interviewsWithColors}
            interviewers={derivedInterviewers}
            selectedInterviewerIds={selectedInterviewerIds}
            onInterviewClick={handleInterviewClick}
            timezone={selectedTimezone}
          />
        )}

        {view === "week" && (
          <CalendarWeekCompact
            currentDate={currentDate}
            interviews={interviewsWithColors}
            interviewers={derivedInterviewers}
            selectedInterviewerIds={selectedInterviewerIds}
            onInterviewClick={handleInterviewClick}
            timezone={selectedTimezone}
          />
        )}

        {view === "month" && (
          <CalendarMiniMonth
            currentDate={currentDate}
            interviews={interviewsWithColors}
            interviewers={derivedInterviewers}
            selectedDay={selectedInterview?.date ?? null}
            onDayClick={handleDayClick}
            onNavigate={(dir) => (dir === "prev" ? handlePrevious() : handleNext())}
            selectedInterviewerIds={selectedInterviewerIds}
            onFilterInterviewer={handleFilterInterviewer}
          />
        )}
      </div>

      {/* Event Popover (when interview selected) - Google Calendar style */}
      {selectedInterview && (
        <EventPopover
          interview={selectedInterview.interview}
          anchorRect={selectedInterview.anchorRect}
          onClose={handleCloseDetail}
          onEdit={onEditInterview}
          onDelete={onDeleteInterview}
          onEmail={onEmailAttendees}
          onReschedule={onRescheduleInterview}
          onViewProfile={onViewCandidateProfile}
          onAddFeedback={onAddFeedback}
          timezone={selectedTimezone}
        />
      )}
    </div>
  )
}

// Re-export components
export { CalendarDayCompact } from "./calendar-day-compact"
export { Calendar3DayCompact } from "./calendar-3day-compact"
export { CalendarWeekCompact } from "./calendar-week-compact"
export { CalendarMiniMonth } from "./calendar-mini-month"
export { EventPopover } from "./event-popover"
