"use client"

import React from "react"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../../atoms/button"
import { Heading } from "../../atoms/heading"
import { CloseIcon } from "../../atoms/icons"
import { getInterviewerColor, STATUS_STYLES } from "./constants"
import type { CalendarInterview } from "./types"
import { formatDateFull, formatTime, getInterviewDuration } from "./utils"

interface CalendarDayPopoverProps {
  readonly date: Date
  readonly interviews: CalendarInterview[]
  readonly onClose: () => void
  readonly onViewWeek?: () => void
  readonly onInterviewClick?: (interview: CalendarInterview) => void
}

export function CalendarDayPopover({
  date,
  interviews,
  onClose,
  onViewWeek,
  onInterviewClick,
}: CalendarDayPopoverProps) {
  const t = useTranslations()

  // Sort interviews by start time
  const sortedInterviews = [...interviews].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  )

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/20" onClick={onClose} />

      {/* Popover */}
      <div className="fixed top-1/2 left-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-gray-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
          <Heading level={3} className="text-base font-semibold text-gray-900">
            {formatDateFull(date)}
          </Heading>
          <Button
            variant="ghost"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <CloseIcon size="sm" />
          </Button>
        </div>

        {/* Interview list */}
        <div className="max-h-[400px] overflow-y-auto p-4">
          {sortedInterviews.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">{t("calendar.noInterviews")}</p>
          ) : (
            <div className="space-y-3">
              {sortedInterviews.map((interview) => (
                <InterviewCard
                  key={interview.id}
                  interview={interview}
                  onClick={() => onInterviewClick?.(interview)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {onViewWeek && (
          <div className="border-t border-gray-100 px-4 py-3">
            <Button
              variant="ghost"
              onClick={onViewWeek}
              className="text-primary hover:text-primary/80 text-sm font-medium"
            >
              {t("calendar.viewWeek")} →
            </Button>
          </div>
        )}
      </div>
    </>
  )
}

// Status badge style lookup
const STATUS_BADGE_CLASSES: Record<string, string> = {
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-gray-200 text-gray-600",
  NO_SHOW: "bg-red-100 text-red-700",
  DEFAULT: "bg-yellow-100 text-yellow-700",
}

function getStatusBadgeClassName(status: string): string {
  return STATUS_BADGE_CLASSES[status] ?? STATUS_BADGE_CLASSES.DEFAULT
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
  const statusStyle = STATUS_STYLES[interview.status] || STATUS_STYLES.SCHEDULED

  const formatIcon =
    interview.format === "VIDEO_CALL" ? "📹" : interview.format === "PHONE" ? "📞" : "🏢"

  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={`w-full rounded-lg border-l-4 bg-gray-50 p-3 text-left transition-colors hover:bg-gray-100 ${color.border} ${statusStyle.overlay} `}
    >
      {/* Time */}
      <div className="mb-1 text-xs font-medium text-gray-500">
        {formatTime(interview.startTime)}
      </div>

      {/* Title with color indicator */}
      <div className="flex items-center gap-2">
        <span className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${color.dot}`} />
        <span
          className={`font-medium text-gray-900 ${interview.status === "CANCELLED" ? "line-through" : ""}`}
        >
          {interview.title}
        </span>
      </div>

      {/* Interviewer */}
      {interview.interviewer && (
        <div className="mt-1 text-sm text-gray-600">{interview.interviewer.name}</div>
      )}

      {/* Applicant */}
      {interview.applicant && (
        <div className="mt-0.5 text-sm text-gray-500">→ {interview.applicant.name}</div>
      )}

      {/* Meta row */}
      <div className="mt-2 flex items-center gap-3 text-xs text-gray-400">
        <span>{duration} min</span>
        <span>{formatIcon}</span>
        {interview.status !== "SCHEDULED" && (
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${getStatusBadgeClassName(interview.status)}`}
          >
            {t(`calendar.status.${interview.status.toLowerCase()}`)}
          </span>
        )}
      </div>
    </Button>
  )
}
