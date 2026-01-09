"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams } from "next/navigation"

import { motion } from "framer-motion"

import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { ScheduledInterviewWithParticipantsDto } from "@/types/interview-template"

/**
 * Interview Booking Confirmation Page
 *
 * Displays interview details after a candidate has booked their interview.
 */
export default function BookingConfirmationPage() {
  const params = useParams()
  const locale = params.locale as string
  const token = params.token as string
  const t = useTranslations()

  const [interview, setInterview] = useState<ScheduledInterviewWithParticipantsDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load interview data from sessionStorage or API
  const loadInterview = useCallback(async () => {
    // First check sessionStorage for data passed from booking page
    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem(`booking_${token}`)
      if (cached) {
        try {
          setInterview(JSON.parse(cached))
          sessionStorage.removeItem(`booking_${token}`)
          setIsLoading(false)
          return
        } catch {
          // Invalid JSON, fall through to API call
        }
      }
    }

    // Fetch from API if no cached data
    try {
      const details = await apiClient.getBookingDetails(token)
      setInterview(details)
    } catch (err) {
      setError(err instanceof Error ? err.message : t("scheduling.portal.error"))
    } finally {
      setIsLoading(false)
    }
  }, [token, t])

  useEffect(() => {
    loadInterview()
  }, [loadInterview])

  // Update page title
  useEffect(() => {
    document.title = t("scheduling.confirmation.title")
  }, [t])

  // Format date and time
  const formatDateTime = (dateStr: string | null, timezone?: string | null) => {
    if (!dateStr) return { date: "", time: "" }

    const date = new Date(dateStr)
    const tz = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone

    const dateFormatted = date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: tz,
    })

    const timeFormatted = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: tz,
    })

    return { date: dateFormatted, time: timeFormatted }
  }

  // Format duration
  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} minutes`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (mins === 0) return `${hours} hour${hours > 1 ? "s" : ""}`
    return `${hours} hour${hours > 1 ? "s" : ""} ${mins} minutes`
  }

  // Generate Google Calendar URL
  const getGoogleCalendarUrl = () => {
    if (!interview?.scheduledAt) return "#"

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

  // Generate ICS file content and download
  const downloadIcs = () => {
    if (!interview?.scheduledAt) return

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

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <motion.div
          className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: [0.7, 1.3, 0.7], opacity: 1 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          role="status"
          aria-label={t("common.loading")}
        />
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="mx-auto max-w-md px-6 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <svg
              className="h-8 w-8 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
          <h1 className="mb-2 text-2xl font-bold text-gray-900">{t("scheduling.portal.error")}</h1>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  const { date, time } = formatDateTime(interview?.scheduledAt ?? null, interview?.timezone)
  const interviewer = interview?.participants?.[0]?.user

  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <motion.div
        className="mx-auto max-w-md px-6 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        {/* Success checkmark */}
        <motion.div
          className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
        >
          <svg
            className="h-10 w-10 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <motion.path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }}
            />
          </svg>
        </motion.div>

        {/* Title */}
        <motion.h1
          className="mb-3 text-2xl font-bold text-gray-900"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
        >
          {t("scheduling.confirmation.title")}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="mb-8 text-gray-600"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
        >
          {t("scheduling.confirmation.subtitle")}
        </motion.p>

        {/* Interview details box */}
        <motion.div
          className="mb-8 rounded-lg bg-gray-50 p-6 text-left"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4, ease: "easeOut" }}
        >
          {interview && (
            <>
              <h2 className="mb-4 font-semibold text-gray-900">{interview.title}</h2>

              <div className="space-y-3 text-sm">
                {/* Date */}
                <div className="flex items-start gap-3">
                  <svg
                    className="mt-0.5 h-5 w-5 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <div>
                    <p className="font-medium text-gray-900">{date}</p>
                    <p className="text-gray-500">{time}</p>
                  </div>
                </div>

                {/* Duration */}
                <div className="flex items-center gap-3">
                  <svg
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span className="text-gray-600">{formatDuration(interview.duration)}</span>
                </div>

                {/* Interviewer */}
                {interviewer && (
                  <div className="flex items-center gap-3">
                    <svg
                      className="h-5 w-5 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    <span className="text-gray-600">{interviewer.name || interviewer.email}</span>
                  </div>
                )}

                {/* Meeting link */}
                {interview.meetingLink && (
                  <div className="flex items-center gap-3">
                    <svg
                      className="h-5 w-5 text-gray-400"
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
                    <a
                      href={interview.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-purple-600 hover:text-purple-700 hover:underline"
                    >
                      {t("scheduling.confirmation.joinMeeting")}
                    </a>
                  </div>
                )}
              </div>

              {/* Timezone */}
              {interview.timezone && (
                <p className="mt-4 text-xs text-gray-400">
                  {t("scheduling.portal.timezone")}: {interview.timezone}
                </p>
              )}
            </>
          )}

          {!interview && (
            <p className="text-sm text-gray-600">{t("scheduling.confirmation.prepare")}</p>
          )}
        </motion.div>

        {/* Calendar links */}
        <motion.div
          className="space-y-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.5, ease: "easeOut" }}
        >
          <p className="text-sm font-medium text-gray-700">
            {t("scheduling.confirmation.addToCalendar")}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <a
              href={getGoogleCalendarUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.5 3h-15A1.5 1.5 0 003 4.5v15A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5v-15A1.5 1.5 0 0019.5 3zM8.25 16.875H6.375v-1.875H8.25v1.875zm0-3.75H6.375V11.25H8.25v1.875zm0-3.75H6.375V7.5H8.25v1.875zm3.75 7.5h-1.875v-1.875H12v1.875zm0-3.75h-1.875V11.25H12v1.875zm0-3.75h-1.875V7.5H12v1.875zm3.75 7.5h-1.875v-1.875h1.875v1.875zm0-3.75h-1.875V11.25h1.875v1.875zm0-3.75h-1.875V7.5h1.875v1.875z" />
              </svg>
              {t("scheduling.confirmation.googleCalendar")}
            </a>
            <button
              type="button"
              onClick={downloadIcs}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM9 10H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm-8 4H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2z" />
              </svg>
              {t("scheduling.confirmation.downloadIcs")}
            </button>
          </div>
        </motion.div>

        {/* Need to change section */}
        <motion.div
          className="mt-8 border-t border-gray-200 pt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.6, ease: "easeOut" }}
        >
          <p className="mb-2 text-sm text-gray-500">{t("scheduling.confirmation.needToChange")}</p>
          <a
            href={`/${locale}/book/${token}`}
            className="text-sm font-medium text-purple-600 hover:text-purple-700"
          >
            {t("scheduling.confirmation.reschedule")}
          </a>
        </motion.div>
      </motion.div>
    </div>
  )
}
