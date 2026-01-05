"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { InterviewStatus } from "@/types/interview-template"
import type { StepOutput } from "@/types/journey"

import { Button } from "../atoms/button"
import {
  CalendarIcon,
  ClockIcon,
  EyeIcon,
  LockIcon,
  RotateCcwIcon,
  UsersIcon,
  WarningIcon,
} from "../atoms/icons"
import { Image } from "../atoms/image"

// Execution status for visual styling
export type ExecutionStatus =
  | "PENDING"
  | "RUNNING"
  | "WAITING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED"
  | "TIMED_OUT"

// Step type for icon mapping
export type StepType =
  | "APPLICATION_RECEIVED" // Internal: trigger step - won't appear in kanban but needed for type compatibility
  | "ANALYZE_CV"
  | "AI_SCREEN_CALL"
  | "AI_SCREEN_VIDEO"
  | "HIRING_MANAGER_SCREEN"
  | "SCHEDULE_INTERVIEW" // 1:1 or panel interview (1-5 interviewers)
  | "END"

// Scheduled interview information for kanban display
export interface ScheduledInterviewInfo {
  status: InterviewStatus
  scheduledAt?: string | null
  interviewerName?: string | null
  interviewerAvatarUrl?: string | null
  interviewerTitle?: string | null
  meetingLink?: string | null
  duration?: number // minutes
  rescheduleCount?: number
  maxReschedules?: number
  bookingExpiresAt?: string | null
  isPanel?: boolean
  participantCount?: number
}

export interface ApplicationCardData {
  id: string
  applicantName: string
  applicantEmail: string
  status: ExecutionStatus
  stepType?: StepType
  stepOutput?: StepOutput
  startedAt?: string
  requiresApproval?: boolean
  resumeUrl?: string
  resumeFileName?: string
  errorCode?: string // System error code (e.g., "TIMEOUT", "SYSTEM_ERROR")
  errorMessage?: string
  // Human review field (for CV analysis)
  requiresHumanReview?: boolean
  // Scheduled interview info (for SCHEDULE_INTERVIEW steps)
  scheduledInterview?: ScheduledInterviewInfo
}

interface ApplicationCardProps {
  readonly application: ApplicationCardData
  readonly onApprove?: (id: string) => void
  readonly onReject?: (id: string) => void
  readonly onClick?: (id: string) => void
  readonly index?: number // For staggered entry animations
  // Scheduling actions
  readonly onResendSchedulingLink?: (id: string) => void
  readonly onReschedule?: (id: string) => void
  readonly onViewMeeting?: (id: string) => void
}

// Status badge styles
const STATUS_STYLES: Record<ExecutionStatus, { bg: string; text: string }> = {
  PENDING: { bg: "bg-gray-100", text: "text-gray-600" },
  RUNNING: { bg: "bg-blue-100", text: "text-blue-700" },
  WAITING: { bg: "bg-amber-100", text: "text-amber-700" },
  COMPLETED: { bg: "bg-green-100", text: "text-green-700" },
  FAILED: { bg: "bg-red-100", text: "text-red-700" },
  CANCELLED: { bg: "bg-gray-100", text: "text-gray-600" },
  TIMED_OUT: { bg: "bg-orange-100", text: "text-orange-700" },
}

// Format relative time - returns diff values for use with translations
function getRelativeTimeDiff(dateString?: string): {
  type: "justNow" | "minutes" | "hours" | "days"
  count: number
} | null {
  if (!dateString) return null
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return { type: "justNow", count: 0 }
  if (diffMins < 60) return { type: "minutes", count: diffMins }
  if (diffHours < 24) return { type: "hours", count: diffHours }
  return { type: "days", count: diffDays }
}

export function ApplicationCard({
  application,
  onApprove,
  onReject,
  onClick,
  index = 0,
  onResendSchedulingLink,
  onReschedule,
  onViewMeeting,
}: ApplicationCardProps) {
  const t = useTranslations()
  const statusStyle = STATUS_STYLES[application.status]

  // Check if this is a scheduling step
  const isSchedulingStep = application.stepType === "SCHEDULE_INTERVIEW"
  const scheduledInterview = application.scheduledInterview

  // Format relative time with translations
  const formatRelativeTime = (dateString?: string): string => {
    const diff = getRelativeTimeDiff(dateString)
    if (!diff) return ""
    switch (diff.type) {
      case "justNow":
        return t("common.justNow")
      case "minutes":
        return t("common.minutesAgo", { count: diff.count })
      case "hours":
        return t("common.hoursAgo", { count: diff.count })
      case "days":
        return t("common.daysAgo", { count: diff.count })
    }
  }

  // Calculate animation delay based on index (max 10 items to avoid long delays)
  const animationDelay = Math.min(index, 10) * 50

  const handleCardClick = () => {
    onClick?.(application.id)
  }

  const handleApprove = (e: React.MouseEvent) => {
    e.stopPropagation()
    onApprove?.(application.id)
  }

  const handleReject = (e: React.MouseEvent) => {
    e.stopPropagation()
    onReject?.(application.id)
  }

  const handleResendLink = (e: React.MouseEvent) => {
    e.stopPropagation()
    onResendSchedulingLink?.(application.id)
  }

  const handleReschedule = (e: React.MouseEvent) => {
    e.stopPropagation()
    onReschedule?.(application.id)
  }

  const handleViewMeeting = (e: React.MouseEvent) => {
    e.stopPropagation()
    onViewMeeting?.(application.id)
  }

  // Format scheduled date/time for display
  const formatScheduledTime = (dateString?: string | null): string => {
    if (!dateString) return ""
    const date = new Date(dateString)
    return date.toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    })
  }

  // Check if this card needs human review (CV analysis)
  const needsHumanReview =
    application.requiresHumanReview &&
    application.status === "WAITING" &&
    application.stepOutput?.requiresHumanReview

  // Get initials for avatar
  const initials = application.applicantName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <div
      onClick={handleCardClick}
      className={cn(
        "group rounded-lg bg-white p-3 shadow-md",
        "transition-all duration-150 ease-out",
        "hover:shadow-lg",
        onClick && "cursor-pointer",
        application.status === "FAILED" && "bg-red-50/30",
        application.status === "CANCELLED" && "bg-gray-50/30",
        application.status === "TIMED_OUT" && "bg-orange-50/30",
        // Entry animation
        "animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-backwards duration-300"
      )}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      {/* Header: Avatar + Name + Status */}
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-medium",
            application.status === "FAILED"
              ? "bg-red-100 text-red-700"
              : application.status === "CANCELLED"
                ? "bg-gray-100 text-gray-700"
                : application.status === "TIMED_OUT"
                  ? "bg-orange-100 text-orange-700"
                  : "bg-purple-100 text-purple-700"
          )}
        >
          {initials}
        </div>

        {/* Name & Email */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-gray-900">{application.applicantName}</p>
          <p className="truncate text-xs text-gray-500">{application.applicantEmail}</p>
        </div>

        {/* Action type indicator - lock for manual execution, eye for human review */}
        {application.requiresApproval && application.status === "WAITING" && !needsHumanReview && (
          <div
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-purple-300 bg-purple-500/20"
            title={t("journeys.manualExecutionRequired")}
          >
            <LockIcon size="xs" className="text-purple-600" />
          </div>
        )}
        {needsHumanReview && (
          <div
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-blue-300 bg-blue-500/20"
            title={t("journeys.humanReviewEnabled")}
          >
            <EyeIcon size="xs" className="text-blue-600" />
          </div>
        )}

        {/* Status Badge */}
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
            statusStyle.bg,
            statusStyle.text
          )}
        >
          {t(`journeys.applications.status.${application.status.toLowerCase()}`)}
        </span>
      </div>

      {/* Step Info (duration, etc.) */}
      {application.stepOutput?.duration !== undefined && (
        <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
          {/* Duration */}
          <div className="flex items-center gap-1">
            <ClockIcon size="xs" className="text-gray-400" />
            <span>{application.stepOutput.duration}m</span>
          </div>
        </div>
      )}

      {/* Time indicator */}
      {application.startedAt && (
        <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
          <ClockIcon size="xs" />
          <span>{formatRelativeTime(application.startedAt)}</span>
        </div>
      )}

      {/* Human Review Indicator */}
      {needsHumanReview && (
        <div className="mt-2 flex items-center gap-1 text-xs text-blue-600">
          <EyeIcon size="xs" />
          <span>{t("journeys.applications.needsReview")}</span>
        </div>
      )}

      {/* Scheduled Interview Info */}
      {isSchedulingStep && scheduledInterview && (
        <div className="mt-2 space-y-1.5">
          {/* Pending Scheduling State */}
          {scheduledInterview.status === "PENDING_SCHEDULING" && (
            <div className="flex items-center gap-1.5 text-xs text-amber-600">
              <CalendarIcon size="xs" />
              <span>{t("scheduling.awaitingBooking")}</span>
            </div>
          )}

          {/* Scheduled/Rescheduled State */}
          {(scheduledInterview.status === "SCHEDULED" ||
            scheduledInterview.status === "RESCHEDULED") &&
            scheduledInterview.scheduledAt && (
              <div className="space-y-1.5">
                {/* Date/Time */}
                <div className="flex items-center gap-1.5 text-xs text-blue-600">
                  <CalendarIcon size="xs" />
                  <span>{formatScheduledTime(scheduledInterview.scheduledAt)}</span>
                  {scheduledInterview.status === "RESCHEDULED" && (
                    <span className="rounded bg-purple-100 px-1 py-0.5 text-[9px] font-medium text-purple-700">
                      {t("scheduling.rescheduled")}
                    </span>
                  )}
                </div>

                {/* Interviewer Info */}
                {scheduledInterview.interviewerName && (
                  <div className="flex items-center gap-1.5">
                    {scheduledInterview.interviewerAvatarUrl ? (
                      <Image
                        src={scheduledInterview.interviewerAvatarUrl}
                        alt={scheduledInterview.interviewerName}
                        width={16}
                        height={16}
                        className="h-4 w-4 rounded-full"
                      />
                    ) : (
                      <div className="flex h-4 w-4 items-center justify-center rounded-full bg-gray-200 text-[8px] font-medium text-gray-600">
                        {scheduledInterview.interviewerName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="text-xs text-gray-600">
                      {scheduledInterview.interviewerName}
                    </span>
                  </div>
                )}

                {/* Panel Interview Indicator */}
                {scheduledInterview.isPanel && scheduledInterview.participantCount && (
                  <div className="flex items-center gap-1 text-xs text-purple-600">
                    <UsersIcon size="xs" />
                    <span>
                      {t("scheduling.panelInterviewers", {
                        count: scheduledInterview.participantCount,
                      })}
                    </span>
                  </div>
                )}
              </div>
            )}

          {/* Completed State */}
          {scheduledInterview.status === "COMPLETED" && (
            <div className="flex items-center gap-1.5 text-xs text-green-600">
              <CalendarIcon size="xs" />
              <span>{t("scheduling.completed")}</span>
              {scheduledInterview.duration && (
                <span>
                  ({t("scheduling.durationMinutes", { duration: scheduledInterview.duration })})
                </span>
              )}
            </div>
          )}

          {/* No Show State */}
          {scheduledInterview.status === "NO_SHOW" && (
            <div className="flex items-center gap-1.5 text-xs text-red-600">
              <WarningIcon size="xs" />
              <span>{t("scheduling.noShow")}</span>
            </div>
          )}

          {/* Cancelled State */}
          {scheduledInterview.status === "CANCELLED" && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <CalendarIcon size="xs" />
              <span>{t("scheduling.cancelled")}</span>
            </div>
          )}
        </div>
      )}

      {/* Scheduling Actions */}
      {isSchedulingStep && scheduledInterview && (
        <div className="mt-3 border-t border-gray-100 pt-3">
          <div className="flex flex-col gap-2">
            {/* Resend Link (for pending scheduling) */}
            {scheduledInterview.status === "PENDING_SCHEDULING" && onResendSchedulingLink && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResendLink}
                className="w-full"
              >
                <CalendarIcon size="xs" className="mr-1.5" />
                {t("scheduling.resendLink")}
              </Button>
            )}

            {/* View Meeting / Reschedule (for scheduled) */}
            {(scheduledInterview.status === "SCHEDULED" ||
              scheduledInterview.status === "RESCHEDULED") && (
              <>
                {scheduledInterview.meetingLink && onViewMeeting && (
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    onClick={handleViewMeeting}
                    className="w-full"
                  >
                    {t("scheduling.viewMeeting")}
                  </Button>
                )}
                {onReschedule &&
                  (scheduledInterview.rescheduleCount ?? 0) <
                    (scheduledInterview.maxReschedules ?? 1) && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleReschedule}
                      className="w-full"
                    >
                      <RotateCcwIcon size="xs" className="mr-1.5" />
                      {t("calendar.reschedule")}
                    </Button>
                  )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Approval Actions (for manual approval or human review) */}
      {((application.requiresApproval && application.status === "WAITING") || needsHumanReview) && (
        <div className="mt-3 border-t border-gray-100 pt-3">
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={handleApprove}
              className="w-full"
            >
              {needsHumanReview ? t("common.approve") : t("journeys.applications.executeStep")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReject}
              className="w-full"
            >
              {needsHumanReview ? t("common.reject") : t("common.abandon")}
            </Button>
          </div>
        </div>
      )}

      {/* Uncompleted indicator - distinguish between screening failure and system error */}
      {(application.status === "FAILED" ||
        application.status === "CANCELLED" ||
        application.status === "TIMED_OUT") && (
        <div
          className={cn(
            "mt-2 flex items-center gap-1 text-xs",
            application.status === "TIMED_OUT"
              ? "text-orange-600"
              : application.status === "CANCELLED"
                ? "text-gray-600"
                : application.errorCode
                  ? "text-red-600"
                  : "text-red-500"
          )}
        >
          <WarningIcon size="xs" />
          <span>
            {application.status === "TIMED_OUT"
              ? t("journeys.applications.timedOut")
              : application.status === "CANCELLED"
                ? t("journeys.applications.cancelled")
                : application.errorCode
                  ? t("journeys.applications.systemError")
                  : t("journeys.applications.didNotPass")}
          </span>
        </div>
      )}
    </div>
  )
}
