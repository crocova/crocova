"use client"

import React from "react"

import { parseISO } from "date-fns"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../../atoms/button"
import { Heading } from "../../atoms/heading"
import { CloseIcon } from "../../atoms/icons"
import { Image } from "../../atoms/image"
import { getInterviewerColor } from "./constants"
import type { CalendarInterview } from "./types"
import { formatDateFull, formatTime, getInterviewDuration } from "./utils"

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

interface CalendarEventPopoverProps {
  readonly interview: CalendarInterview
  readonly onClose: () => void
  readonly onJoinMeeting?: () => void
  readonly onReschedule?: () => void
}

export function CalendarEventPopover({
  interview,
  onClose,
  onJoinMeeting,
  onReschedule,
}: CalendarEventPopoverProps) {
  const t = useTranslations()
  const date = parseISO(interview.startTime)
  const duration = getInterviewDuration(interview)
  const colorIndex = interview.interviewer?.colorIndex || 0
  const color = getInterviewerColor(colorIndex)

  const formatLabel =
    interview.format === "VIDEO_CALL"
      ? t("calendar.format.videoCall")
      : interview.format === "PHONE"
        ? t("calendar.format.phone")
        : t("calendar.format.inPerson")

  const formatIcon =
    interview.format === "VIDEO_CALL" ? "📹" : interview.format === "PHONE" ? "📞" : "🏢"

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/20" onClick={onClose} />

      {/* Popover */}
      <div className="fixed top-1/2 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-xl border border-gray-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-gray-100 px-4 py-3">
          <div>
            <Heading level={3} size="sm" className="text-gray-900">
              {interview.title}
            </Heading>
            {interview.status !== "SCHEDULED" && (
              <span
                className={`mt-1 inline-block rounded px-2 py-0.5 text-xs font-medium ${getStatusBadgeClassName(interview.status)}`}
              >
                {t(`calendar.status.${interview.status.toLowerCase()}`)}
              </span>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <CloseIcon size="sm" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Date & Time Info */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              {/* eslint-disable-next-line crocova/no-hardcoded-text -- Decorative emoji */}
              <span className="text-base">📅</span>
              <span>{formatDateFull(date)}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              {/* eslint-disable-next-line crocova/no-hardcoded-text -- Decorative emoji */}
              <span className="text-base">🕐</span>
              <span>
                {formatTime(interview.startTime)} - {formatTime(interview.endTime)} (
                {t("calendar.duration", { duration })})
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <span className="text-base">{formatIcon}</span>
              <span>{formatLabel}</span>
            </div>
          </div>

          {/* Divider */}
          <div className="my-4 border-t border-gray-100" />

          {/* Interviewer */}
          {interview.interviewer && (
            <div className="mb-4">
              <div className="mb-2 text-xs font-medium tracking-wide text-gray-400 uppercase">
                {t("calendar.interviewer")}
              </div>
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${color.bg}`}
                >
                  {interview.interviewer.avatarUrl ? (
                    <Image
                      src={interview.interviewer.avatarUrl}
                      alt={interview.interviewer.name}
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <span className={`text-sm font-semibold ${color.text}`}>
                      {interview.interviewer.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{interview.interviewer.name}</div>
                </div>
              </div>
            </div>
          )}

          {/* Candidate */}
          {interview.applicant && (
            <div>
              <div className="mb-2 text-xs font-medium tracking-wide text-gray-400 uppercase">
                {t("calendar.candidate")}
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                  {interview.applicant.avatarUrl ? (
                    <Image
                      src={interview.applicant.avatarUrl}
                      alt={interview.applicant.name}
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-sm font-semibold text-gray-600">
                      {interview.applicant.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{interview.applicant.name}</div>
                  {interview.applicant.email && (
                    <div className="text-sm text-gray-500">{interview.applicant.email}</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        {(interview.meetingLink || onReschedule) && interview.status === "SCHEDULED" && (
          <div className="flex gap-2 border-t border-gray-100 p-4">
            {interview.meetingLink && (
              <Button variant="default" size="sm" onClick={onJoinMeeting} className="flex-1">
                {t("calendar.joinMeeting")}
              </Button>
            )}
            {onReschedule && (
              <Button variant="outline" size="sm" onClick={onReschedule} className="flex-1">
                {t("calendar.reschedule")}
              </Button>
            )}
          </div>
        )}
      </div>
    </>
  )
}
