"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { SlotPicker } from "@/components/ui-v3/organisms/schedule-interview-modal/slot-picker"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  AvailableSlotDto,
  ScheduledInterviewWithParticipantsDto,
} from "@/types/interview-template"

// Common timezone values for selection (labels are translated via t())
const TIMEZONE_VALUES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Tokyo",
] as const

interface BookingClientProps {
  readonly token: string
}

export function BookingClient({ token }: BookingClientProps) {
  const params = useParams()
  const router = useRouter()
  const locale = params.locale as string
  const t = useTranslations()

  const [interview, setInterview] = useState<ScheduledInterviewWithParticipantsDto | null>(null)
  const [slots, setSlots] = useState<AvailableSlotDto[]>([])
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlotDto | null>(null)
  const [timezone, setTimezone] = useState(() => {
    if (typeof Intl !== "undefined") {
      return Intl.DateTimeFormat().resolvedOptions().timeZone
    }
    return "America/New_York"
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isConfirming, setIsConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load interview details
  const loadInterview = useCallback(async () => {
    try {
      const details = await apiClient.getBookingDetails(token)
      setInterview(details)
    } catch (err) {
      setError(err instanceof Error ? err.message : t("scheduling.portal.error"))
    }
  }, [token, t])

  // Load available slots
  const loadSlots = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const startDate = new Date().toISOString().split("T")[0]
      const endDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]

      const availableSlots = await apiClient.getBookingSlots(token, {
        startDate,
        endDate,
        timezone,
      })
      setSlots(availableSlots)
    } catch (err) {
      setError(err instanceof Error ? err.message : t("scheduling.portal.error"))
    } finally {
      setIsLoading(false)
    }
  }, [token, timezone, t])

  // Load interview details on mount
  useEffect(() => {
    loadInterview()
  }, [loadInterview])

  // Load slots on mount and when timezone changes
  useEffect(() => {
    loadSlots()
  }, [loadSlots])

  // Handle slot confirmation
  const handleConfirm = async () => {
    if (!selectedSlot) return

    setIsConfirming(true)
    setError(null)
    try {
      const result = await apiClient.confirmBooking(token, {
        scheduledAt: selectedSlot.startTime,
        timezone,
      })

      // Store result in sessionStorage for confirmation page
      if (typeof window !== "undefined") {
        sessionStorage.setItem(`booking_${token}`, JSON.stringify(result))
      }

      // Redirect to confirmation page
      router.push(`/${locale}/book/${token}/confirm`)
    } catch (err) {
      setError(err instanceof Error ? err.message : t("scheduling.portal.error"))
      setIsConfirming(false)
    }
  }

  // Format duration for display
  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (mins === 0) return `${hours} hr`
    return `${hours} hr ${mins} min`
  }

  // Get interview format label
  const getFormatLabel = (format: string) => {
    switch (format) {
      case "VIDEO_CALL":
        return t("scheduling.portal.formatVideo")
      case "PHONE":
        return t("scheduling.portal.formatPhone")
      case "IN_PERSON":
        return t("scheduling.portal.formatInPerson")
      default:
        return format
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-2xl font-bold text-gray-900">
            {interview?.title || t("scheduling.portal.title")}
          </h1>
          {interview && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {formatDuration(interview.duration)}
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                {getFormatLabel(interview.format)}
              </span>
            </div>
          )}
          {interview?.description && (
            <p className="mt-3 text-sm text-gray-500">{interview.description}</p>
          )}
        </div>

        {/* Main card */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          {/* Candidate info (show who's booking) */}
          {interview && (
            <div className="mb-6 rounded-lg bg-gray-50 p-4">
              <p className="text-sm text-gray-600">
                {t("scheduling.portal.bookingFor", { name: interview.candidateName })}
              </p>
            </div>
          )}

          {/* Timezone selector */}
          <div className="mb-6">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              {t("scheduling.portal.timezone")}
            </label>
            <div className="flex items-center gap-2">
              <select
                value={timezone}
                onChange={(e) => {
                  setTimezone(e.target.value)
                  setSelectedSlot(null)
                }}
                className="flex-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
              >
                {TIMEZONE_VALUES.map((tz) => (
                  <option key={tz} value={tz}>
                    {t(`scheduling.portal.timezones.${tz.replace("/", "_")}`)}
                  </option>
                ))}
                {!TIMEZONE_VALUES.includes(timezone as (typeof TIMEZONE_VALUES)[number]) && (
                  <option value={timezone}>{timezone}</option>
                )}
              </select>
              <button
                type="button"
                onClick={() => {
                  if (typeof Intl !== "undefined") {
                    const detected = Intl.DateTimeFormat().resolvedOptions().timeZone
                    setTimezone(detected)
                    setSelectedSlot(null)
                  }
                }}
                className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
              >
                {t("scheduling.portal.changeTimezone")}
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>
          )}

          {/* Slot picker */}
          <div className="mb-6">
            <h2 className="mb-4 text-lg font-medium text-gray-900">
              {t("scheduling.portal.selectDate")}
            </h2>
            <SlotPicker
              slots={slots}
              selectedSlot={selectedSlot}
              onSelectSlot={setSelectedSlot}
              timezone={timezone}
              isLoading={isLoading}
            />
          </div>

          {/* Confirm button */}
          <div className="border-t border-gray-200 pt-6">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!selectedSlot || isConfirming}
              className={cn(
                "w-full rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                selectedSlot && !isConfirming
                  ? "bg-purple-600 text-white hover:bg-purple-700"
                  : "cursor-not-allowed bg-gray-100 text-gray-400"
              )}
            >
              {isConfirming ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="h-4 w-4 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  {t("scheduling.portal.confirming")}
                </span>
              ) : (
                t("scheduling.portal.confirm")
              )}
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-gray-500">
          {t("scheduling.portal.timezone")}: {timezone}
        </p>
      </div>
    </div>
  )
}
