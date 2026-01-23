"use client"

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

import { differenceInMinutes, parseISO } from "date-fns"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Avatar } from "../../atoms/avatar"
import { Badge } from "../../atoms/badge"
import { Button } from "../../atoms/button"
import { Heading } from "../../atoms/heading"
import {
  BriefcaseIcon,
  BuildingIcon,
  ClockIcon,
  CloseIcon,
  CopyIcon,
  EditIcon,
  EyeIcon,
  MailIcon,
  PhoneIcon,
  RotateCcwIcon,
  TrashIcon,
  UsersIcon,
  VideoIcon,
} from "../../atoms/icons"
import { Link } from "../../atoms/link"
import { getInterviewerColor } from "./constants"
import type { CalendarInterview } from "./types"

interface EventPopoverProps {
  readonly interview: CalendarInterview
  readonly anchorRect: DOMRect | null
  readonly onClose: () => void
  readonly onEdit?: (interview: CalendarInterview) => void
  readonly onDelete?: (interview: CalendarInterview) => void
  readonly onEmail?: (interview: CalendarInterview) => void
  readonly onReschedule?: (interview: CalendarInterview) => void
  readonly onViewProfile?: (interview: CalendarInterview) => void
  readonly onAddFeedback?: (interview: CalendarInterview) => void
  readonly timezone?: string
}

const POPOVER_WIDTH = 380
const PADDING = 16

/**
 * Smart positioning algorithm that handles all edge cases
 */
function calculateSmartPosition(
  anchorRect: DOMRect | null,
  popoverHeight: number
): { left: number; top: number } {
  const viewport = { width: window.innerWidth, height: window.innerHeight }

  if (!anchorRect) {
    return {
      left: (viewport.width - POPOVER_WIDTH) / 2,
      top: (viewport.height - popoverHeight) / 2,
    }
  }

  // Horizontal positioning
  let left: number
  const spaceOnRight = viewport.width - anchorRect.right - PADDING
  const spaceOnLeft = anchorRect.left - PADDING

  if (spaceOnRight >= POPOVER_WIDTH + PADDING) {
    left = anchorRect.right + PADDING
  } else if (spaceOnLeft >= POPOVER_WIDTH + PADDING) {
    left = anchorRect.left - POPOVER_WIDTH - PADDING
  } else {
    left = Math.max(PADDING, (viewport.width - POPOVER_WIDTH) / 2)
  }

  // Vertical positioning - center on anchor
  const anchorCenterY = anchorRect.top + anchorRect.height / 2
  let top = anchorCenterY - popoverHeight / 2

  const minTop = PADDING
  const maxTop = viewport.height - popoverHeight - PADDING

  if (popoverHeight >= viewport.height - 2 * PADDING) {
    top = (viewport.height - popoverHeight) / 2
  } else {
    top = Math.max(minTop, Math.min(top, maxTop))
  }

  return { left, top }
}

// Status badge component
function StatusBadge({
  status,
  t,
}: {
  readonly status: string
  readonly t: (key: string) => string
}) {
  const variants: Record<string, { bg: string; text: string; labelKey: string }> = {
    SCHEDULED: { bg: "bg-blue-50", text: "text-blue-700", labelKey: "calendar.status.scheduled" },
    COMPLETED: { bg: "bg-green-50", text: "text-green-700", labelKey: "calendar.status.completed" },
    CANCELLED: { bg: "bg-red-50", text: "text-red-700", labelKey: "calendar.status.cancelled" },
    RESCHEDULED: {
      bg: "bg-amber-50",
      text: "text-amber-700",
      labelKey: "calendar.status.rescheduled",
    },
    NO_SHOW: { bg: "bg-gray-100", text: "text-gray-700", labelKey: "calendar.status.no_show" },
    PENDING_SCHEDULING: {
      bg: "bg-purple-50",
      text: "text-purple-700",
      labelKey: "calendar.status.pending_scheduling",
    },
  }

  const variant = variants[status] || variants.SCHEDULED

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        variant.bg,
        variant.text
      )}
    >
      {t(variant.labelKey)}
    </span>
  )
}

// Format badge component
function FormatBadge({
  format,
  t,
}: {
  readonly format: string
  readonly t: (key: string) => string
}) {
  const config: Record<string, { icon: React.ReactNode; labelKey: string; color: string }> = {
    VIDEO_CALL: {
      icon: <VideoIcon size="xs" />,
      labelKey: "calendar.format.videoCall",
      color: "text-blue-600",
    },
    PHONE: {
      icon: <PhoneIcon size="xs" />,
      labelKey: "calendar.format.phone",
      color: "text-green-600",
    },
    IN_PERSON: {
      icon: <BuildingIcon size="xs" />,
      labelKey: "calendar.format.inPerson",
      color: "text-purple-600",
    },
  }

  const item = config[format] || config.VIDEO_CALL

  return (
    <div className={cn("flex items-center gap-1.5 text-sm", item.color)}>
      {item.icon}
      <span className="font-medium">{t(item.labelKey)}</span>
    </div>
  )
}

export function EventPopover({
  interview,
  anchorRect,
  onClose,
  onEdit,
  onDelete,
  onEmail,
  onReschedule,
  onViewProfile,
  onAddFeedback,
  timezone,
}: EventPopoverProps) {
  const t = useTranslations()
  const effectiveTimezone = timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
  const popoverRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [copied, setCopied] = useState(false)
  const [measuredHeight, setMeasuredHeight] = useState(500)
  const [position, setPosition] = useState(() => calculateSmartPosition(anchorRect, 500))

  // Measure actual popover height
  useLayoutEffect(() => {
    if (popoverRef.current) {
      setMeasuredHeight(popoverRef.current.offsetHeight)
    }
  }, [interview])

  // Calculate position
  useEffect(() => {
    setPosition(calculateSmartPosition(anchorRect, measuredHeight))
  }, [anchorRect, measuredHeight])

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      setPosition(calculateSmartPosition(anchorRect, measuredHeight))
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [anchorRect, measuredHeight])

  // Animate in and disable scroll
  useEffect(() => {
    requestAnimationFrame(() => setIsVisible(true))
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [])

  // Handle Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose()
      }
    }
    document.addEventListener("keydown", handleEscape)
    return () => document.removeEventListener("keydown", handleEscape)
  }, [onClose])

  // Copy meeting link
  const handleCopyLink = useCallback(async () => {
    if (interview.meetingLink) {
      try {
        await navigator.clipboard.writeText(interview.meetingLink)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch {
        // Clipboard API not available or permission denied
      }
    }
  }, [interview.meetingLink])

  // Formatting
  const startDate = parseISO(interview.startTime)
  const endDate = parseISO(interview.endTime)
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: effectiveTimezone,
  }).format(startDate)
  const formatTimeOnly = (date: Date) =>
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: effectiveTimezone,
    }).format(date)
  const formattedTime = `${formatTimeOnly(startDate)} – ${formatTimeOnly(endDate)}`
  const durationMinutes = differenceInMinutes(endDate, startDate)
  function formatDuration(minutes: number) {
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    if (remainingMinutes > 0) return `${hours}h ${remainingMinutes}m`
    return `${hours}h`
  }
  const durationDisplay = formatDuration(durationMinutes)

  // Colors
  const colorIndex = interview.interviewer?.colorIndex ?? 0
  const color = getInterviewerColor(colorIndex)

  // Meeting link display
  const meetingLinkDisplay = interview.meetingLink
    ? interview.meetingLink.replace(/^https?:\/\//, "").slice(0, 35)
    : null

  const isVideoCall = interview.format === "VIDEO_CALL"
  const isPhoneCall = interview.format === "PHONE"
  const isInPerson = interview.format === "IN_PERSON"

  const attendeeCount = [interview.interviewer, interview.applicant].filter(Boolean).length

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
        onWheel={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
      />

      {/* Popover */}
      <div
        ref={popoverRef}
        className={cn(
          "fixed z-50 flex max-h-[85vh] w-[380px] flex-col rounded-xl border border-gray-200 bg-white shadow-2xl transition-all duration-200",
          isVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        )}
        style={{ left: position.left, top: position.top }}
      >
        {/* Header Actions */}
        <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-3 py-2">
          <div className="flex items-center gap-0.5">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(interview)}
                className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                title={t("common.edit")}
              >
                <EditIcon size="sm" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(interview)}
                className="rounded-full p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                title={t("common.delete")}
              >
                <TrashIcon size="sm" />
              </Button>
            )}
            {onEmail && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEmail(interview)}
                className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                title={t("common.email")}
              >
                <MailIcon size="sm" />
              </Button>
            )}
            {onReschedule && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onReschedule(interview)}
                className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                title={t("calendar.reschedule")}
              >
                <RotateCcwIcon size="sm" />
              </Button>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <CloseIcon size="sm" />
          </Button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Title + Status Section */}
          <div className="border-b border-gray-100 px-4 py-3">
            <div className="flex items-start gap-3">
              <div className={cn("mt-1.5 h-3 w-3 shrink-0 rounded", color.dot)} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <Heading level={3} size="md">
                    {interview.title}
                  </Heading>
                  <StatusBadge status={interview.status} t={t} />
                </div>
              </div>
            </div>
          </div>

          {/* Date/Time Section */}
          <div className="border-b border-gray-100 px-4 py-3">
            <div className="flex items-start gap-3">
              <ClockIcon size="sm" className="mt-0.5 shrink-0 text-gray-400" />
              <div>
                <p className="text-sm font-medium text-gray-900">{formattedDate}</p>
                <p className="text-sm text-gray-500">
                  {formattedTime} <span className="text-gray-400">({durationDisplay})</span>
                </p>
              </div>
            </div>
          </div>

          {/* Format + Join Section */}
          <div className="border-b border-gray-100 px-4 py-3">
            <FormatBadge format={interview.format} t={t} />

            {/* Join button for video/phone */}
            {interview.meetingLink && (isVideoCall || isPhoneCall) && (
              <div className="mt-3">
                <Link
                  href={interview.meetingLink}
                  external
                  className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors",
                    isVideoCall
                      ? "bg-blue-600 hover:bg-blue-700"
                      : "bg-green-600 hover:bg-green-700"
                  )}
                >
                  {isVideoCall ? <VideoIcon size="sm" /> : <PhoneIcon size="sm" />}
                  {isVideoCall ? t("calendar.joinMeeting") : t("calendar.joinCall")}
                </Link>
                <div className="mt-2 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                  <span className="truncate text-xs text-gray-500">{meetingLinkDisplay}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyLink}
                    className={cn(
                      "ml-2 shrink-0 rounded p-1 transition-colors",
                      copied
                        ? "bg-green-100 text-green-600"
                        : "text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                    )}
                    title={copied ? t("journeys.applications.copied") : t("calendar.copyLink")}
                  >
                    <CopyIcon size="xs" />
                  </Button>
                </div>
              </div>
            )}

            {/* Location for in-person */}
            {isInPerson && interview.location && (
              <div className="mt-3 flex items-start gap-2 text-sm text-gray-600">
                <BuildingIcon size="sm" className="mt-0.5 shrink-0 text-gray-400" />
                <span>{interview.location}</span>
              </div>
            )}
          </div>

          {/* Job Info Section */}
          {(interview.jobPosition || interview.interviewType) && (
            <div className="border-b border-gray-100 px-4 py-3">
              {interview.jobPosition && (
                <div className="flex items-center gap-2">
                  <BriefcaseIcon size="sm" className="text-gray-400" />
                  <span className="text-sm text-gray-900">{interview.jobPosition}</span>
                </div>
              )}
              {interview.interviewType && (
                <div className="mt-2">
                  <Badge variant="neutral" size="sm">
                    {interview.interviewType}
                  </Badge>
                </div>
              )}
            </div>
          )}

          {/* Attendees Section */}
          {(interview.interviewer || interview.applicant) && (
            <div className="border-b border-gray-100 px-4 py-3">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
                  <UsersIcon size="sm" />
                  <span>{t("calendar.attendeesCount", { count: attendeeCount })}</span>
                </div>
                {onEmail && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEmail(interview)}
                    className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                    title={t("common.email")}
                  >
                    <MailIcon size="xs" />
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                {/* Interviewer */}
                {interview.interviewer && (
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={interview.interviewer.avatarUrl}
                      fallback={interview.interviewer.name[0]}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {interview.interviewer.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {t("calendar.interviewer")}
                        {interview.interviewer.title && ` · ${interview.interviewer.title}`}
                      </p>
                    </div>
                  </div>
                )}

                {/* Candidate */}
                {interview.applicant && (
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={interview.applicant.avatarUrl}
                      fallback={interview.applicant.name[0]}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {interview.applicant.name}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {t("calendar.candidate")}
                        {interview.applicant.email && ` · ${interview.applicant.email}`}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Description Section */}
          {interview.description && (
            <div className="border-b border-gray-100 px-4 py-3">
              <p className="text-sm leading-relaxed text-gray-600">{interview.description}</p>
            </div>
          )}

          {/* Quick Actions Footer */}
          {(onViewProfile || onAddFeedback) && (
            <div className="px-4 py-3">
              <div className="flex gap-2">
                {onViewProfile && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewProfile(interview)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                  >
                    <EyeIcon size="sm" />
                    {t("calendar.viewProfile")}
                  </Button>
                )}
                {onAddFeedback && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onAddFeedback(interview)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                  >
                    <EditIcon size="sm" />
                    {t("calendar.viewFeedback")}
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
