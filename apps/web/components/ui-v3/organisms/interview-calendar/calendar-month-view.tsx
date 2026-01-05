"use client"

import { Button } from "@/components/ui-v3/atoms/button"
import { useTranslations } from "@/lib/i18n"

import { getInterviewerColor } from "./constants"
import type { CalendarInterview, DayData } from "./types"
import { getMonthDays } from "./utils"

interface CalendarMonthViewProps {
  readonly currentDate: Date
  readonly interviews: CalendarInterview[]
  readonly selectedInterviewerIds?: string[]
  readonly onDayClick?: (date: Date, interviews: CalendarInterview[]) => void
}

const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const

export function CalendarMonthView({
  currentDate,
  interviews,
  selectedInterviewerIds,
  onDayClick,
}: CalendarMonthViewProps) {
  const t = useTranslations()

  // Filter interviews based on selected interviewers
  const filteredInterviews =
    selectedInterviewerIds && selectedInterviewerIds.length > 0
      ? interviews.filter(
          (interview) =>
            interview.interviewer && selectedInterviewerIds.includes(interview.interviewer.id)
        )
      : interviews

  // Recalculate days with filtered interviews
  const filteredDays = getMonthDays(currentDate, filteredInterviews)

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      {/* Day headers */}
      <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
        {DAY_KEYS.map((dayKey, index) => (
          <div
            key={dayKey}
            className={`px-2 py-3 text-center text-xs font-semibold tracking-wide uppercase ${
              index >= 5 ? "text-gray-400" : "text-gray-600"
            }`}
          >
            {t(`calendar.days.${dayKey}`)}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {filteredDays.map((day, index) => (
          <DayCell
            key={day.date.toISOString()}
            day={day}
            isLastRow={index >= filteredDays.length - 7}
            isLastColumn={(index + 1) % 7 === 0}
            onClick={() => onDayClick?.(day.date, day.interviews)}
          />
        ))}
      </div>
    </div>
  )
}

interface DayCellProps {
  readonly day: DayData
  readonly isLastRow: boolean
  readonly isLastColumn: boolean
  readonly onClick?: () => void
}

function DayCell({ day, isLastRow, isLastColumn, onClick }: DayCellProps) {
  const hasInterviews = day.interviews.length > 0
  const dayNumber = day.date.getDate()

  // Group interviews by interviewer for dot display
  const interviewerDots = getInterviewerDots(day.interviews)

  return (
    <Button
      variant="ghost"
      onClick={onClick}
      disabled={!hasInterviews}
      className={`relative min-h-[100px] p-2 text-left transition-colors ${!isLastRow ? "border-b border-gray-100" : ""} ${!isLastColumn ? "border-r border-gray-100" : ""} ${day.isCurrentMonth ? "bg-white" : "bg-gray-50/50"} ${day.isWeekend && day.isCurrentMonth ? "bg-gray-50/30" : ""} ${hasInterviews ? "hover:bg-primary/10 cursor-pointer" : "cursor-default"} `}
      title={hasInterviews ? `${day.interviews.length} interview(s) - Click to view` : undefined}
    >
      {/* Day number */}
      <div
        className={`mb-1 flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium ${day.isToday ? "bg-primary text-white" : ""} ${!day.isToday && day.isCurrentMonth ? "text-gray-900" : ""} ${!day.isToday && !day.isCurrentMonth ? "text-gray-400" : ""} `}
      >
        {dayNumber}
      </div>

      {/* Interview dots */}
      {hasInterviews && (
        <div className="mt-1 flex flex-wrap gap-1">
          {interviewerDots.map((dot) => (
            <InterviewDot key={dot.interviewerId} colorIndex={dot.colorIndex} count={dot.count} />
          ))}
        </div>
      )}

      {/* Interview count badge for many interviews */}
      {day.interviews.length > 4 && (
        <div className="absolute right-1 bottom-1 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
          +{day.interviews.length - 4}
        </div>
      )}
    </Button>
  )
}

interface InterviewDotProps {
  readonly colorIndex: number
  readonly count: number
}

function InterviewDot({ colorIndex, count }: InterviewDotProps) {
  const color = getInterviewerColor(colorIndex)

  // Show multiple dots for multiple interviews by same interviewer
  if (count === 1) {
    return <span className={`h-2.5 w-2.5 rounded-full ${color.dot}`} />
  }

  // For multiple interviews, show a wider pill with count
  return (
    <span
      className={`flex h-2.5 items-center justify-center rounded-full px-1.5 text-[8px] font-bold text-white ${color.dot}`}
    >
      {count}
    </span>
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

  // Sort by color index for consistent display
  return Array.from(groupedMap.values()).sort((a, b) => a.colorIndex - b.colorIndex)
}
