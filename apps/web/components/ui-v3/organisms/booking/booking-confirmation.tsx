"use client"

import * as React from "react"

import { Button } from "@/components/ui-v3/atoms/button"
import { Heading } from "@/components/ui-v3/atoms/heading"
import { CheckCircleIcon, ClockIcon, UserIcon } from "@/components/ui-v3/atoms/icons"
import { Link } from "@/components/ui-v3/atoms/link"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { ScheduledInterviewWithParticipantsDto } from "@/types/interview-template"

interface BookingConfirmationProps {
  /** Interview data */
  readonly interview: ScheduledInterviewWithParticipantsDto
  /** Current locale for links */
  readonly locale: string
  /** Booking token for reschedule link */
  readonly token: string
  /** Additional class names */
  readonly className?: string
}

/**
 * BookingConfirmation displays the confirmed interview details.
 * Renders as the center+right content in the BookingLayout.
 */
export function BookingConfirmation({
  interview,
  locale,
  token,
  className,
}: BookingConfirmationProps) {
  const t = useTranslations()

  // Format date and time
  const formatDateTime = (dateStr: string | null, timezone?: string | null) => {
    if (!dateStr) return { date: "", time: "", weekday: "" }

    const date = new Date(dateStr)
    const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone

    const weekday = date.toLocaleDateString("en-US", {
      weekday: "long",
      timeZone: tz,
    })

    const dateFormatted = date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: tz,
    })

    const timeFormatted = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: tz,
    })

    return { date: dateFormatted, time: timeFormatted, weekday }
  }

  // Format duration
  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (mins === 0) return `${hours} hr`
    return `${hours} hr ${mins} min`
  }

  // Generate Google Calendar URL
  const getGoogleCalendarUrl = () => {
    if (!interview.scheduledAt) return "#"

    const startDate = new Date(interview.scheduledAt)
    const endDate = new Date(startDate.getTime() + interview.duration * 60 * 1000)

    const formatGoogleDate = (d: Date) =>
      d
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "")

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: interview.title,
      dates: `${formatGoogleDate(startDate)}/${formatGoogleDate(endDate)}`,
      details: interview.description || `Interview with ${interview.candidateName}`,
    })

    if (interview.meetingLink) {
      params.append("location", interview.meetingLink)
    }

    return `https://calendar.google.com/calendar/render?${params.toString()}`
  }

  // Generate Outlook Calendar URL
  const getOutlookCalendarUrl = () => {
    if (!interview.scheduledAt) return "#"

    const startDate = new Date(interview.scheduledAt)
    const endDate = new Date(startDate.getTime() + interview.duration * 60 * 1000)

    const params = new URLSearchParams({
      path: "/calendar/action/compose",
      rru: "addevent",
      subject: interview.title,
      startdt: startDate.toISOString(),
      enddt: endDate.toISOString(),
      body: interview.description || `Interview with ${interview.candidateName}`,
    })

    if (interview.meetingLink) {
      params.append("location", interview.meetingLink)
    }

    return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`
  }

  // Generate ICS file content and download
  const downloadIcs = () => {
    if (!interview.scheduledAt) return

    const startDate = new Date(interview.scheduledAt)
    const endDate = new Date(startDate.getTime() + interview.duration * 60 * 1000)

    const formatIcsDate = (d: Date) =>
      d
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}/, "")

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Crocova//Interview Scheduling//EN",
      "BEGIN:VEVENT",
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(startDate)}`,
      `DTEND:${formatIcsDate(endDate)}`,
      `SUMMARY:${interview.title}`,
      `DESCRIPTION:${interview.description || `Interview with ${interview.candidateName}`}`,
      interview.meetingLink ? `LOCATION:${interview.meetingLink}` : "",
      `UID:${interview.id}@crocova.com`,
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .filter(Boolean)
      .join("\r\n")

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `interview-${interview.id}.ics`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const { date, time, weekday } = formatDateTime(interview.scheduledAt, interview.timezone)
  const interviewer = interview.participants?.[0]?.user

  return (
    <div className={cn("flex flex-col lg:flex-row lg:gap-0", className)}>
      {/* Center: Confirmation Details */}
      <div className="flex-1 border-b border-gray-100 p-6 lg:border-r lg:border-b-0">
        {/* Success Header */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
            <CheckCircleIcon size="sm" className="text-[#a800b7]" />
          </div>
          <div>
            <Heading level={2} size="lg" className="text-gray-900">
              {t("scheduling.confirmation.title")}
            </Heading>
            <p className="text-sm text-gray-500">{t("scheduling.confirmation.subtitle")}</p>
          </div>
        </div>

        {/* Date and Time */}
        <div className="mb-6 rounded-lg bg-purple-50 p-4">
          <p className="text-lg font-semibold text-gray-900">{weekday}</p>
          <p className="text-gray-700">{date}</p>
          <p className="mt-1 text-xl font-bold text-[#a800b7]">{time}</p>
        </div>

        {/* Details Grid */}
        <div className="space-y-4">
          {/* Duration */}
          <div className="flex items-center gap-3">
            <ClockIcon size="sm" className="text-gray-400" />
            <div>
              <p className="text-xs font-medium tracking-wide text-gray-400 uppercase">
                {t("scheduling.confirmation.duration")}
              </p>
              <p className="text-sm text-gray-900">{formatDuration(interview.duration)}</p>
            </div>
          </div>

          {/* Interviewer */}
          {interviewer && (
            <div className="flex items-center gap-3">
              <UserIcon size="sm" className="text-gray-400" />
              <div>
                <p className="text-xs font-medium tracking-wide text-gray-400 uppercase">
                  {t("scheduling.confirmation.interviewer")}
                </p>
                <p className="text-sm text-gray-900">{interviewer.name || interviewer.email}</p>
              </div>
            </div>
          )}

          {/* Meeting Link */}
          {interview.meetingLink && (
            <div className="flex items-center gap-3">
              <svg
                className="h-4 w-4 flex-shrink-0 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              <div>
                <p className="text-xs font-medium tracking-wide text-gray-400 uppercase">
                  {t("emailTemplates.variables.interviewMeetingLink")}
                </p>
                <Link href={interview.meetingLink} external className="text-sm font-medium">
                  {t("scheduling.confirmation.joinMeeting")}
                </Link>
              </div>
            </div>
          )}

          {/* Timezone */}
          {interview.timezone && (
            <p className="text-xs text-gray-400">
              {t("scheduling.portal.timezone")}: {interview.timezone}
            </p>
          )}
        </div>
      </div>

      {/* Right: Calendar Actions */}
      <div className="flex flex-col p-6 lg:w-[260px]">
        {/* Add to Calendar */}
        <div className="mb-6">
          <p className="mb-3 text-sm font-semibold text-gray-900">
            {t("scheduling.confirmation.addToCalendar")}
          </p>
          <div className="space-y-2">
            <Link
              href={getGoogleCalendarUrl()}
              external
              className="flex w-full items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.5 3h-15A1.5 1.5 0 003 4.5v15A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5v-15A1.5 1.5 0 0019.5 3zM8.25 16.875H6.375v-1.875H8.25v1.875zm0-3.75H6.375V11.25H8.25v1.875zm0-3.75H6.375V7.5H8.25v1.875zm3.75 7.5h-1.875v-1.875H12v1.875zm0-3.75h-1.875V11.25H12v1.875zm0-3.75h-1.875V7.5H12v1.875zm3.75 7.5h-1.875v-1.875h1.875v1.875zm0-3.75h-1.875V11.25h1.875v1.875zm0-3.75h-1.875V7.5h1.875v1.875z" />
              </svg>
              {t("scheduling.confirmation.googleCalendar")}
            </Link>

            <Link
              href={getOutlookCalendarUrl()}
              external
              className="flex w-full items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM9 10H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm-8 4H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z" />
              </svg>
              {t("scheduling.confirmation.outlookCalendar")}
            </Link>

            <Button
              type="button"
              variant="outline"
              onClick={downloadIcs}
              className="w-full justify-start gap-3 py-3"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              {t("scheduling.confirmation.downloadIcs")}
            </Button>
          </div>
        </div>

        {/* Reschedule Section */}
        <div className="mt-auto border-t border-gray-100 pt-6">
          <p className="mb-2 text-sm text-gray-500">{t("scheduling.confirmation.needToChange")}</p>
          <Link href={`/${locale}/book/${token}`} className="text-sm font-medium">
            {t("scheduling.confirmation.reschedule")}
          </Link>
        </div>
      </div>
    </div>
  )
}
