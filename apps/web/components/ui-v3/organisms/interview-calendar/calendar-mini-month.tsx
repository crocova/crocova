"use client"

import { isSameDay } from "date-fns"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../../atoms/button"
import { Heading } from "../../atoms/heading"
import { ChevronLeftIcon, ChevronRightIcon } from "../../atoms/icons"
import { getInterviewerColor } from "./constants"
import type { CalendarInterview, CalendarInterviewer } from "./types"
import { formatMonthYear, getMonthDays } from "./utils"

interface CalendarMiniMonthProps {
  readonly currentDate: Date
  readonly interviews: CalendarInterview[]
  readonly interviewers: CalendarInterviewer[]
  readonly selectedDay: Date | null
  readonly onDayClick: (date: Date, interviews: CalendarInterview[]) => void
  readonly onNavigate: (direction: "prev" | "next") => void
  readonly selectedInterviewerIds?: string[]
  readonly onFilterInterviewer?: (id: string) => void
}

const DAY_HEADERS = ["M", "T", "W", "T", "F", "S", "S"]

export function CalendarMiniMonth({
  currentDate,
  interviews,
  interviewers,
  selectedDay,
  onDayClick,
  onNavigate,
  selectedInterviewerIds,
  onFilterInterviewer,
}: CalendarMiniMonthProps) {
  const t = useTranslations()

  // Filter interviews based on selected interviewers
  const filteredInterviews =
    selectedInterviewerIds && selectedInterviewerIds.length > 0
      ? interviews.filter(
          (interview) =>
            interview.interviewer && selectedInterviewerIds.includes(interview.interviewer.id)
        )
      : interviews

  const days = getMonthDays(currentDate, filteredInterviews)

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white/80 shadow-lg shadow-gray-200/50 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        {/* Navigation */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            onClick={() => onNavigate("prev")}
            className="hover:bg-primary/10 hover:text-primary rounded-lg p-1.5 text-gray-400 transition-all active:scale-95"
            title={t("calendar.previous")}
          >
            <ChevronLeftIcon size="sm" />
          </Button>

          <Heading
            as="h3"
            className="text-primary min-w-[140px] text-center text-base font-semibold"
          >
            {formatMonthYear(currentDate)}
          </Heading>

          <Button
            variant="ghost"
            onClick={() => onNavigate("next")}
            className="hover:bg-primary/10 hover:text-primary rounded-lg p-1.5 text-gray-400 transition-all active:scale-95"
            title={t("calendar.next")}
          >
            <ChevronRightIcon size="sm" />
          </Button>
        </div>

        {/* Mini Legend */}
        {interviewers.length > 0 && (
          <div className="flex items-center gap-1.5">
            {interviewers.slice(0, 5).map((interviewer) => {
              const color = getInterviewerColor(interviewer.colorIndex)
              const isSelected =
                !selectedInterviewerIds ||
                selectedInterviewerIds.length === 0 ||
                selectedInterviewerIds.includes(interviewer.id)

              return (
                <Button
                  key={interviewer.id}
                  variant="ghost"
                  onClick={() => onFilterInterviewer?.(interviewer.id)}
                  className={cn(
                    "h-3 w-3 rounded-full p-0 transition-all hover:scale-125",
                    color.dot,
                    isSelected ? "opacity-100" : "opacity-30"
                  )}
                  title={interviewer.name}
                />
              )
            })}
            {interviewers.length > 5 && (
              <span className="text-[10px] text-gray-400">+{interviewers.length - 5}</span>
            )}
          </div>
        )}
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 border-t border-gray-100/50 px-2">
        {DAY_HEADERS.map((day, index) => (
          <div
            key={`${day}-${index}`}
            className={cn(
              "py-2 text-center text-[10px] font-semibold tracking-wide uppercase",
              index >= 5 ? "text-gray-300" : "text-gray-400"
            )}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-px bg-gray-50/50 px-2 pb-3">
        {days.map((day) => {
          const dayInterviews = day.interviews
          const hasInterviews = dayInterviews.length > 0
          const isSelected = selectedDay && isSameDay(day.date, selectedDay)
          const interviewerDots = getInterviewerDots(dayInterviews)

          return (
            <Button
              key={day.date.toISOString()}
              variant="ghost"
              onClick={() => hasInterviews && onDayClick(day.date, dayInterviews)}
              disabled={!hasInterviews}
              className={cn(
                "group relative flex h-10 flex-col items-center justify-center rounded-lg transition-all duration-200",
                // Base states
                day.isCurrentMonth ? "text-gray-900" : "text-gray-300",
                day.isWeekend && day.isCurrentMonth && "text-gray-400",
                // Today
                day.isToday && "ring-primary ring-2 ring-offset-1",
                // Selected
                isSelected && "bg-primary/20 shadow-inner",
                // Hover
                hasInterviews &&
                  !isSelected &&
                  "hover:bg-primary/10 cursor-pointer hover:scale-105",
                // No interviews
                !hasInterviews && "cursor-default"
              )}
            >
              {/* Day Number */}
              <span
                className={cn(
                  "text-xs font-medium",
                  day.isToday && "text-primary font-bold",
                  isSelected && "text-primary"
                )}
              >
                {day.date.getDate()}
              </span>

              {/* Interview Dots */}
              {hasInterviews && (
                <div className="mt-0.5 flex items-center gap-0.5">
                  {interviewerDots.slice(0, 4).map((dot) => (
                    <span
                      key={dot.interviewerId}
                      className={cn(
                        "h-1.5 w-1.5 rounded-full transition-transform group-hover:scale-125",
                        getInterviewerColor(dot.colorIndex).dot
                      )}
                    />
                  ))}
                  {interviewerDots.length > 4 && (
                    <span className="text-[8px] text-gray-400">+{interviewerDots.length - 4}</span>
                  )}
                </div>
              )}

              {/* Today pulse indicator */}
              {day.isToday && (
                <span className="bg-primary absolute -top-0.5 -right-0.5 h-2 w-2 animate-pulse rounded-full" />
              )}
            </Button>
          )
        })}
      </div>
    </div>
  )
}

// Helper to group interviews by interviewer for dot display
interface InterviewerDot {
  interviewerId: string
  colorIndex: number
  count: number
}

function getInterviewerDots(interviews: CalendarInterview[]): InterviewerDot[] {
  const groupedMap = new Map<string, InterviewerDot>()

  interviews.forEach((interview) => {
    const interviewerId = interview.interviewer?.id || "unassigned"
    const colorIndex = interview.interviewer?.colorIndex || 0

    if (groupedMap.has(interviewerId)) {
      const existing = groupedMap.get(interviewerId)!
      existing.count++
    } else {
      groupedMap.set(interviewerId, {
        interviewerId,
        colorIndex,
        count: 1,
      })
    }
  })

  return Array.from(groupedMap.values()).sort((a, b) => a.colorIndex - b.colorIndex)
}
