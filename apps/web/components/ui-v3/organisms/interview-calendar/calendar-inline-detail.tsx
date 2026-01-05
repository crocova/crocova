"use client"

import React from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../../atoms/button"
import { Heading } from "../../atoms/heading"
import { CloseIcon } from "../../atoms/icons"
import { Link } from "../../atoms/link"
import { getInterviewerColor } from "./constants"
import type { CalendarInterview } from "./types"
import { formatDateFull, formatTime, getInterviewDuration } from "./utils"

interface CalendarInlineDetailProps {
  readonly date: Date
  readonly interviews: CalendarInterview[]
  readonly onClose: () => void
  readonly onInterviewClick?: (interview: CalendarInterview) => void
}

export function CalendarInlineDetail({
  date,
  interviews,
  onClose,
  onInterviewClick,
}: CalendarInlineDetailProps) {
  const t = useTranslations()

  // Sort interviews by start time
  const sortedInterviews = [...interviews].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  )

  // Use state for animation on mount
  const [isVisible, setIsVisible] = React.useState(false)

  React.useEffect(() => {
    // Trigger animation after mount
    requestAnimationFrame(() => setIsVisible(true))
  }, [])

  return (
    <div
      className={cn(
        "mt-3 origin-top overflow-hidden rounded-2xl border border-gray-100 bg-white/90 shadow-lg shadow-gray-200/50 backdrop-blur-sm transition-all duration-200 ease-out",
        isVisible ? "translate-y-0 scale-y-100 opacity-100" : "-translate-y-2 scale-y-95 opacity-0"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100/50 px-4 py-3">
        <div className="flex items-center gap-2">
          {/* eslint-disable-next-line crocova/no-hardcoded-text */}
          <span className="text-lg">📅</span>
          <Heading level={4} className="text-sm font-semibold text-gray-900">
            {formatDateFull(date)}
          </Heading>
          <span className="bg-primary/20 text-primary rounded-full px-2 py-0.5 text-[10px] font-medium">
            {interviews.length}{" "}
            {interviews.length === 1 ? t("calendar.interview") : t("calendar.interviews")}
          </span>
        </div>
        <Button
          variant="ghost"
          onClick={onClose}
          className="rounded-lg p-1.5 text-gray-400 transition-all hover:bg-gray-100 hover:text-gray-600 active:scale-95"
        >
          <CloseIcon size="sm" />
        </Button>
      </div>

      {/* Interview List */}
      <div className="max-h-[280px] overflow-y-auto p-3">
        <div className="space-y-2">
          {sortedInterviews.map((interview) => (
            <InterviewCard
              key={interview.id}
              interview={interview}
              onClick={() => onInterviewClick?.(interview)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

interface InterviewCardProps {
  readonly interview: CalendarInterview
  readonly onClick?: () => void
}

function InterviewCard({ interview, onClick }: InterviewCardProps) {
  const t = useTranslations()
  const colorIndex = interview.interviewer?.colorIndex || 0
  const color = getInterviewerColor(colorIndex)
  const duration = getInterviewDuration(interview)

  const formatIcon =
    interview.format === "VIDEO_CALL" ? "📹" : interview.format === "PHONE" ? "📞" : "🏢"

  const isCancelled = interview.status === "CANCELLED"
  const isCompleted = interview.status === "COMPLETED"

  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={cn(
        "group flex w-full items-start gap-3 rounded-xl border-l-4 bg-gray-50/80 p-3 text-left transition-all duration-200",
        "hover:translate-x-1 hover:bg-white hover:shadow-md",
        color.border,
        isCancelled && "opacity-50"
      )}
    >
      {/* Time Column */}
      <div className="w-16 shrink-0">
        <div className={cn("text-xs font-semibold", color.text)}>
          {formatTime(interview.startTime)}
        </div>
        <div className="text-[10px] text-gray-400">{duration} min</div>
      </div>

      {/* Content Column */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={cn("text-sm font-medium text-gray-900", isCancelled && "line-through")}>
            {interview.title}
          </span>
          {isCompleted && (
            <span className="rounded bg-green-100 px-1.5 py-0.5 text-[10px] font-medium text-green-700">
              ✓
            </span>
          )}
          {isCancelled && (
            <span className="rounded bg-gray-200 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
              {t("calendar.status.cancelled")}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
          {interview.interviewer && (
            <>
              <span className={cn("h-2 w-2 rounded-full", color.dot)} />
              <span>{interview.interviewer.name}</span>
            </>
          )}
          {interview.applicant && (
            <>
              <span className="text-gray-300">→</span>
              <span>{interview.applicant.name}</span>
            </>
          )}
        </div>

        <div className="mt-1.5 flex items-center gap-2 text-[10px] text-gray-400">
          <span>{formatIcon}</span>
          {interview.meetingLink && (
            <Link
              href={interview.meetingLink}
              external
              className="text-primary opacity-0 transition-opacity group-hover:opacity-100"
              onClick={(e) => e.stopPropagation()}
            >
              {t("calendar.join")} →
            </Link>
          )}
        </div>
      </div>

      {/* Hover Arrow */}
      <div className="self-center text-gray-300 opacity-0 transition-opacity group-hover:opacity-100">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Button>
  )
}
