"use client"

import * as React from "react"
import { useMemo } from "react"

import { Button } from "@/components/ui-v3/atoms/button"
import { ClockIcon, RefreshIcon, WarningIcon } from "@/components/ui-v3/atoms/icons"
import { Spinner } from "@/components/ui-v3/atoms/spinner"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { AvailableSlotDto } from "@/types/interview-template"

interface BookingTimeSlotsProps {
  /** Available slots from API */
  readonly slots: AvailableSlotDto[]
  /** Currently selected slot */
  readonly selectedSlot: AvailableSlotDto | null
  /** Callback when a slot is selected */
  readonly onSelectSlot: (slot: AvailableSlotDto) => void
  /** Currently selected date in YYYY-MM-DD format */
  readonly selectedDate: string | null
  /** Current timezone for formatting */
  readonly timezone: string
  /** Interview duration in minutes */
  readonly duration: number
  /** Whether slots are loading */
  readonly isLoading: boolean
  /** Callback when confirm button is clicked */
  readonly onConfirm: () => void
  /** Whether confirmation is in progress */
  readonly isConfirming: boolean
  /** Error message to display */
  readonly error?: string | null
  /** When slots were last fetched */
  readonly lastFetchedAt?: Date | null
  /** Whether slots are being refreshed in the background */
  readonly isRefreshing?: boolean
  /** Callback to manually refresh slots */
  readonly onRefresh?: () => void
  /** Additional class names */
  readonly className?: string
}

/**
 * BookingTimeSlots displays available time slots and the confirm button.
 * Shows time ranges with accent borders.
 */
export function BookingTimeSlots({
  slots,
  selectedSlot,
  onSelectSlot,
  selectedDate,
  timezone,
  duration: _duration,
  isLoading,
  onConfirm,
  isConfirming,
  error,
  lastFetchedAt,
  isRefreshing,
  onRefresh,
  className,
}: BookingTimeSlotsProps) {
  const t = useTranslations()

  // Format relative time for staleness indicator
  const formatRelativeTime = React.useCallback(
    (date: Date) => {
      const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
      if (seconds < 60) return t("scheduling.booking.justNow")
      const minutes = Math.floor(seconds / 60)
      if (minutes === 1) return t("scheduling.booking.oneMinuteAgo")
      if (minutes < 60) return t("scheduling.booking.minutesAgo", { count: minutes })
      const hours = Math.floor(minutes / 60)
      if (hours === 1) return t("scheduling.booking.oneHourAgo")
      return t("scheduling.booking.hoursAgo", { count: hours })
    },
    [t]
  )

  // Helper to get date in timezone as YYYY-MM-DD
  const getDateInTimezone = React.useCallback(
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

  // Filter slots for the selected date
  const slotsForDate = useMemo(() => {
    if (!selectedDate) return []
    return slots
      .filter((slot) => getDateInTimezone(slot.startTime) === selectedDate)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
  }, [slots, selectedDate, getDateInTimezone])

  // Format time range (e.g., "9:00 - 9:30 AM")
  const formatTimeRange = React.useCallback(
    (startTime: string, endTime: string) => {
      const start = new Date(startTime)
      const end = new Date(endTime)

      const startStr = start.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: timezone,
        hour12: true,
      })

      const endStr = end.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        timeZone: timezone,
        hour12: true,
      })

      // Remove AM/PM from start if both are same period
      const startPeriod = startStr.slice(-2)
      const endPeriod = endStr.slice(-2)
      if (startPeriod === endPeriod) {
        return `${startStr.slice(0, -3)} - ${endStr}`
      }
      return `${startStr} - ${endStr}`
    },
    [timezone]
  )

  // Format selected date for header
  const formattedDate = useMemo(() => {
    if (!selectedDate) return null
    const date = new Date(selectedDate + "T12:00:00")
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    })
  }, [selectedDate])

  // Check if multiple interviewers
  const hasMultipleInterviewers = useMemo(() => {
    const interviewerIds = new Set(slotsForDate.map((s) => s.interviewerId))
    return interviewerIds.size > 1
  }, [slotsForDate])

  // Loading state
  if (isLoading) {
    return (
      <div className={cn("flex flex-col items-center justify-center py-8", className)}>
        <Spinner size="md" />
        <p className="mt-2 text-sm text-gray-500">{t("scheduling.portal.loading")}</p>
      </div>
    )
  }

  // No date selected state
  if (!selectedDate) {
    return (
      <div className={cn("flex flex-col items-center justify-center py-8", className)}>
        <ClockIcon size="md" className="text-gray-300" />
        <p className="mt-2 text-center text-sm text-gray-500">
          {t("scheduling.booking.selectDateFirst")}
        </p>
      </div>
    )
  }

  // No slots available for date - show error if present before empty state
  if (slotsForDate.length === 0) {
    return (
      <div className={cn("flex flex-col items-center justify-center py-8", className)}>
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
            <WarningIcon size="xs" className="mt-0.5 flex-shrink-0 text-red-600" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
        <ClockIcon size="md" className="text-gray-300" />
        <p className="mt-2 text-center text-sm text-gray-500">
          {t("scheduling.booking.noSlotsForDate")}
        </p>
        <p className="mt-1 text-center text-xs text-gray-400">
          {t("scheduling.booking.selectAnotherDate")}
        </p>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-1 flex-col", className)}>
      {/* Error message */}
      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3">
          <WarningIcon size="xs" className="mt-0.5 flex-shrink-0 text-red-600" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Date Header with staleness indicator */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-lg font-semibold text-gray-900">{formattedDate}</p>
        {lastFetchedAt && onRefresh && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex h-auto items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 disabled:opacity-50"
            title={t("scheduling.booking.refreshSlots")}
          >
            {isRefreshing ? (
              <Spinner size="xs" className="h-3 w-3" />
            ) : (
              <RefreshIcon size="xs" className="h-3 w-3" />
            )}
            <span>{formatRelativeTime(lastFetchedAt)}</span>
          </Button>
        )}
      </div>

      {/* Scrollable Time Slots */}
      <div className="max-h-[240px] space-y-1.5 overflow-y-auto pr-2 [scrollbar-gutter:stable] sm:max-h-[320px] sm:space-y-2">
        {slotsForDate.map((slot) => {
          const isSelected =
            selectedSlot?.startTime === slot.startTime && selectedSlot?.memberId === slot.memberId

          return (
            <Button
              key={`${slot.startTime}-${slot.memberId}`}
              type="button"
              variant="ghost"
              onClick={() => onSelectSlot(slot)}
              className={cn(
                "w-full justify-start rounded-lg border px-4 py-3.5 text-sm font-medium transition-all",
                isSelected
                  ? "border-[#a800b7] bg-[#a800b7] text-white hover:bg-[#8a0094]"
                  : "border-gray-200 bg-white text-gray-900 hover:border-[#a800b7] hover:bg-purple-50"
              )}
              aria-selected={isSelected}
            >
              {formatTimeRange(slot.startTime, slot.endTime)}
              {hasMultipleInterviewers && slot.interviewerName && (
                <span
                  className={cn("ml-2 text-xs", isSelected ? "text-purple-100" : "text-gray-500")}
                >
                  ({slot.interviewerName.split(" ")[0]})
                </span>
              )}
            </Button>
          )
        })}
      </div>

      {/* Confirm button */}
      <Button
        type="button"
        onClick={onConfirm}
        disabled={!selectedSlot || isConfirming}
        isLoading={isConfirming}
        className="mt-4 w-full py-3"
      >
        {t("scheduling.portal.confirm")}
      </Button>
    </div>
  )
}
