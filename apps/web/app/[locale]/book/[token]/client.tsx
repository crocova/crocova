"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import {
  BookingCalendar,
  BookingCalendarSkeleton,
  BookingInfoPanel,
  BookingInfoPanelSkeleton,
  BookingLayout,
  BookingTimeSlots,
  BookingTimeSlotsSkeleton,
} from "@/components/ui-v3/organisms/booking"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type {
  AvailableSlotDto,
  ScheduledInterviewWithParticipantsDto,
} from "@/types/interview-template"

// Auto-refresh interval: 2 minutes
const REFRESH_INTERVAL_MS = 2 * 60 * 1000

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
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [timezone, setTimezone] = useState(() => {
    if (typeof Intl !== "undefined") {
      return Intl.DateTimeFormat().resolvedOptions().timeZone
    }
    return "America/New_York"
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isConfirming, setIsConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Slot freshness tracking
  const [lastFetchedAt, setLastFetchedAt] = useState<Date | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Helper to get date in timezone as YYYY-MM-DD
  const getDateInTimezone = useCallback(
    (isoString: string) => {
      const date = new Date(isoString)
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(date)
    },
    [timezone]
  )

  // Compute available dates from slots
  const availableDates = useMemo(() => {
    const dates = new Set<string>()
    slots.forEach((slot) => {
      dates.add(getDateInTimezone(slot.startTime))
    })
    return dates
  }, [slots, getDateInTimezone])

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
  const loadSlots = useCallback(
    async (options?: { silent?: boolean }) => {
      // Silent refresh doesn't show loading state
      if (!options?.silent) {
        setIsLoading(true)
      }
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
        setLastFetchedAt(new Date())

        // Auto-select first available date if we have slots and no date selected
        if (availableSlots.length > 0 && !selectedDate) {
          const firstDate = getDateInTimezone(availableSlots[0].startTime)
          setSelectedDate(firstDate)
        }

        // If current selected slot is no longer available, clear it
        if (selectedSlot) {
          const stillAvailable = availableSlots.some(
            (s) =>
              s.startTime === selectedSlot.startTime &&
              s.interviewerId === selectedSlot.interviewerId
          )
          if (!stillAvailable) {
            setSelectedSlot(null)
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : t("scheduling.portal.error"))
      } finally {
        setIsLoading(false)
        setIsRefreshing(false)
      }
    },
    [token, timezone, t, selectedDate, selectedSlot, getDateInTimezone]
  )

  // Manual refresh handler
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true)
    await loadSlots({ silent: true })
  }, [loadSlots])

  // Load interview details on mount
  useEffect(() => {
    loadInterview()
  }, [loadInterview])

  // Load slots on mount and when timezone changes
  useEffect(() => {
    loadSlots()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timezone])

  // Auto-refresh slots periodically and on tab visibility change
  useEffect(() => {
    // Start periodic refresh
    const startRefreshInterval = () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current)
      }
      refreshIntervalRef.current = setInterval(() => {
        // Only refresh if page is visible
        if (document.visibilityState === "visible") {
          setIsRefreshing(true)
          loadSlots({ silent: true })
        }
      }, REFRESH_INTERVAL_MS)
    }

    // Handle visibility change - refresh if returning to page after interval
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && lastFetchedAt) {
        const timeSinceLastFetch = Date.now() - lastFetchedAt.getTime()
        if (timeSinceLastFetch > REFRESH_INTERVAL_MS) {
          setIsRefreshing(true)
          loadSlots({ silent: true })
        }
      }
    }

    startRefreshInterval()
    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current)
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [loadSlots, lastFetchedAt])

  // Handle timezone change
  const handleTimezoneChange = useCallback((newTimezone: string) => {
    setTimezone(newTimezone)
    setSelectedSlot(null)
    setSelectedDate(null)
  }, [])

  // Handle date selection
  const handleDateSelect = useCallback((date: string) => {
    setSelectedDate(date)
    setSelectedSlot(null)
  }, [])

  // Handle slot selection
  const handleSlotSelect = useCallback((slot: AvailableSlotDto) => {
    setSelectedSlot(slot)
  }, [])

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
      const errorMessage = err instanceof Error ? err.message : ""

      // Check if this is a slot conflict error
      const isSlotConflict =
        errorMessage.toLowerCase().includes("no longer available") ||
        errorMessage.toLowerCase().includes("conflict") ||
        errorMessage.toLowerCase().includes("slot")

      if (isSlotConflict) {
        // Slot was taken by someone else - show specific error and refresh
        setError(t("scheduling.portal.slotTaken"))
        setSelectedSlot(null)
        // Refresh slots to show updated availability
        setIsRefreshing(true)
        await loadSlots({ silent: true })
      } else {
        setError(errorMessage || t("scheduling.portal.error"))
      }
      setIsConfirming(false)
    }
  }

  // Get interviewer from participants
  const interviewer = useMemo(() => {
    if (!interview?.participants?.[0]?.user) return null
    const user = interview.participants[0].user
    return {
      name: user.name || user.email,
      email: user.email,
      image: user.image || null,
    }
  }, [interview])

  // Error state
  if (error && !interview && !isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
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

  // Initial loading state - show skeleton layout for instant visual feedback
  if (!interview && isLoading) {
    return (
      <BookingLayout
        infoPanel={<BookingInfoPanelSkeleton />}
        calendar={<BookingCalendarSkeleton />}
        timeSlots={<BookingTimeSlotsSkeleton />}
      />
    )
  }

  return (
    <BookingLayout
      infoPanel={
        <BookingInfoPanel
          title={interview?.title || t("scheduling.portal.title")}
          duration={interview?.duration || 30}
          format={interview?.format || "VIDEO_CALL"}
          description={interview?.description}
          candidateName={interview?.candidateName || ""}
          interviewer={interviewer}
          organizationName={interview?.organizationName}
          organizationLogo={interview?.organizationLogo}
        />
      }
      calendar={
        <BookingCalendar
          availableDates={availableDates}
          selectedDate={selectedDate}
          onSelectDate={handleDateSelect}
          timezone={timezone}
          onTimezoneChange={handleTimezoneChange}
          slots={slots}
        />
      }
      timeSlots={
        <BookingTimeSlots
          slots={slots}
          selectedSlot={selectedSlot}
          onSelectSlot={handleSlotSelect}
          selectedDate={selectedDate}
          timezone={timezone}
          duration={interview?.duration || 30}
          isLoading={isLoading}
          onConfirm={handleConfirm}
          isConfirming={isConfirming}
          error={error}
          lastFetchedAt={lastFetchedAt}
          isRefreshing={isRefreshing}
          onRefresh={handleRefresh}
        />
      }
    />
  )
}
