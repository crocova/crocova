"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams } from "next/navigation"

import { BookingConfirmationTemplate } from "@/components/ui-v3/templates"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type { ScheduledInterviewWithParticipantsDto } from "@/types/interview-template"

/**
 * Interview Booking Confirmation Page
 *
 * Displays interview details after a candidate has booked their interview.
 * Uses the same visual structure as the booking page for continuity.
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

  return (
    <BookingConfirmationTemplate
      interview={interview}
      isLoading={isLoading}
      error={error}
      locale={locale}
      token={token}
      t={t}
    />
  )
}
