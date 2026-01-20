"use client"

import * as React from "react"
import { useCallback, useMemo, useState } from "react"

import { Button } from "@/components/ui-v3/atoms/button"
import { Heading } from "@/components/ui-v3/atoms/heading"
import { ChevronLeftIcon, ChevronRightIcon, GlobeIcon } from "@/components/ui-v3/atoms/icons"
import { Select } from "@/components/ui-v3/atoms/select"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { AvailableSlotDto } from "@/types/interview-template"

interface BookingCalendarProps {
  /** Set of available dates in YYYY-MM-DD format */
  readonly availableDates: Set<string>
  /** Currently selected date in YYYY-MM-DD format */
  readonly selectedDate: string | null
  /** Callback when a date is selected */
  readonly onSelectDate: (date: string) => void
  /** Current timezone */
  readonly timezone: string
  /** Callback when timezone changes */
  readonly onTimezoneChange: (timezone: string) => void
  /** Available slots for density calculation */
  readonly slots?: AvailableSlotDto[]
  /** Additional class names */
  readonly className?: string
}

// Weekday translation keys (Monday first)
const WEEKDAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const

/**
 * BookingCalendar displays a full month calendar with available dates highlighted.
 * Includes month navigation, timezone selection, and slot density indicators.
 */
export function BookingCalendar({
  availableDates,
  selectedDate,
  onSelectDate,
  timezone,
  onTimezoneChange,
  slots = [],
  className,
}: BookingCalendarProps) {
  const t = useTranslations()

  // Common timezone options with translation keys
  const timezoneOptions = useMemo(
    () => [
      { value: "America/New_York", label: t("scheduling.booking.timezones.eastern") },
      { value: "America/Chicago", label: t("scheduling.booking.timezones.central") },
      { value: "America/Denver", label: t("scheduling.booking.timezones.mountain") },
      { value: "America/Los_Angeles", label: t("scheduling.booking.timezones.pacific") },
      { value: "Europe/London", label: t("scheduling.booking.timezones.london") },
      { value: "Europe/Paris", label: t("scheduling.booking.timezones.paris") },
      { value: "Asia/Tokyo", label: t("scheduling.booking.timezones.tokyo") },
    ],
    [t]
  )

  // Track the currently displayed month (first day of month)
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })

  // Get today's date in YYYY-MM-DD format for the selected timezone
  const today = useMemo(() => {
    const now = new Date()
    // Use Intl.DateTimeFormat with the selected timezone to get the correct "today"
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now)
  }, [timezone])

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

  // Calculate slot density for a date (0-3 dots)
  const getSlotDensity = useCallback(
    (dateStr: string) => {
      const count = slots.filter((s) => getDateInTimezone(s.startTime) === dateStr).length
      if (count === 0) return 0
      if (count <= 3) return 1
      if (count <= 6) return 2
      return 3
    },
    [slots, getDateInTimezone]
  )

  // Navigate to previous month
  const handlePrevMonth = useCallback(() => {
    setCurrentMonth((prev) => {
      const newMonth = new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
      // Don't go before current month
      const now = new Date()
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      if (newMonth < currentMonthStart) {
        return prev
      }
      return newMonth
    })
  }, [])

  // Navigate to next month
  const handleNextMonth = useCallback(() => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }, [])

  // Check if we can go to previous month
  const canGoPrev = useMemo(() => {
    const now = new Date()
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const prevMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    return prevMonth >= currentMonthStart
  }, [currentMonth])

  // Generate calendar grid for the current month
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()

    // First day of month
    const firstDay = new Date(year, month, 1)
    // Last day of month
    const lastDay = new Date(year, month + 1, 0)

    // Day of week for first day (0 = Sunday, 1 = Monday, etc.)
    // Convert to Monday = 0
    let startDayOfWeek = firstDay.getDay() - 1
    if (startDayOfWeek < 0) startDayOfWeek = 6

    // Total days in month
    const daysInMonth = lastDay.getDate()

    // Generate 6 weeks of days (42 cells)
    const days: Array<{
      date: string
      day: number
      isCurrentMonth: boolean
      isToday: boolean
      isAvailable: boolean
      isPast: boolean
    }> = []

    // Previous month trailing days
    const prevMonth = new Date(year, month, 0)
    const prevMonthDays = prevMonth.getDate()
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const day = prevMonthDays - i
      const prevMonthDate = new Date(year, month - 1, day)
      const dateStr = formatDateString(prevMonthDate)
      days.push({
        date: dateStr,
        day,
        isCurrentMonth: false,
        isToday: dateStr === today,
        isAvailable: availableDates.has(dateStr),
        isPast: dateStr < today,
      })
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month, day)
      const dateStr = formatDateString(currentDate)
      days.push({
        date: dateStr,
        day,
        isCurrentMonth: true,
        isToday: dateStr === today,
        isAvailable: availableDates.has(dateStr),
        isPast: dateStr < today,
      })
    }

    // Next month leading days (fill to 42)
    const remainingDays = 42 - days.length
    for (let day = 1; day <= remainingDays; day++) {
      const nextMonthDate = new Date(year, month + 1, day)
      const dateStr = formatDateString(nextMonthDate)
      days.push({
        date: dateStr,
        day,
        isCurrentMonth: false,
        isToday: dateStr === today,
        isAvailable: availableDates.has(dateStr),
        isPast: dateStr < today,
      })
    }

    return days
  }, [currentMonth, today, availableDates])

  // Format month/year for header
  const monthYearLabel = useMemo(() => {
    return currentMonth.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    })
  }, [currentMonth])

  // Get current time in timezone
  const currentTimeInTimezone = useMemo(() => {
    const now = new Date()
    return now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone,
      hour12: true,
    })
  }, [timezone])

  return (
    <div className={className}>
      {/* Header */}
      <Heading level={2} size="lg" className="mb-6 text-gray-900">
        {t("scheduling.booking.selectDateTime")}
      </Heading>

      {/* Month Navigation */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-base font-medium text-gray-900">{monthYearLabel}</span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handlePrevMonth}
            disabled={!canGoPrev}
            className="h-9 w-9 p-0"
            aria-label={t("scheduling.booking.previousMonth")}
          >
            <ChevronLeftIcon size="md" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleNextMonth}
            className="h-9 w-9 p-0"
            aria-label={t("scheduling.booking.nextMonth")}
          >
            <ChevronRightIcon size="md" />
          </Button>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="mb-3 grid grid-cols-7 gap-1">
        {WEEKDAY_KEYS.map((key) => (
          <div key={key} className="py-2 text-center text-sm font-medium text-gray-400">
            {t(`scheduling.booking.days.${key}`)}
          </div>
        ))}
      </div>

      {/* Calendar Grid - with density dots */}
      <div className="mb-6 grid grid-cols-7 gap-1 sm:gap-1.5">
        {calendarDays.map((day, index) => {
          const isSelected = day.date === selectedDate
          const isClickable = day.isAvailable && !day.isPast
          const density = day.isAvailable && !day.isPast ? getSlotDensity(day.date) : 0

          return (
            <Button
              key={`${day.date}-${index}`}
              type="button"
              variant="ghost"
              disabled={!isClickable}
              onClick={() => isClickable && onSelectDate(day.date)}
              className={cn(
                "relative flex h-10 w-full flex-col items-center justify-center rounded-lg p-0 text-xs transition-colors sm:h-12 sm:text-sm",
                // Current month vs other months
                day.isCurrentMonth ? "font-medium" : "font-normal",
                // Base states
                !day.isCurrentMonth && "text-gray-300 hover:bg-transparent",
                day.isCurrentMonth && day.isPast && "text-gray-300 hover:bg-transparent",
                day.isCurrentMonth &&
                  !day.isPast &&
                  !day.isAvailable &&
                  "text-gray-400 hover:bg-transparent",
                // Available dates
                day.isCurrentMonth &&
                  day.isAvailable &&
                  !day.isPast &&
                  !isSelected &&
                  "text-[#a800b7] hover:bg-purple-50",
                // Selected state
                isSelected && "bg-[#a800b7] text-white hover:bg-[#8a0194]",
                // Today indicator
                day.isToday && !isSelected && "ring-1 ring-gray-200"
              )}
              aria-label={`${day.date}${day.isAvailable ? `, ${t("common.available")}` : `, ${t("common.unavailable")}`}`}
              aria-selected={isSelected}
            >
              <span>{day.day}</span>
              {density > 0 && (
                <span className="mt-1 flex gap-0.5">
                  {Array.from({ length: density }).map((_, i) => (
                    <span
                      key={i}
                      className={cn(
                        "h-1 w-1 rounded-full",
                        isSelected ? "bg-white" : "bg-[#a800b7]"
                      )}
                    />
                  ))}
                </span>
              )}
            </Button>
          )
        })}
      </div>

      {/* Timezone Selector */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <GlobeIcon size="sm" className="shrink-0 text-gray-400" />
        <Select
          value={timezone}
          onChange={(e) => onTimezoneChange(e.target.value)}
          options={
            // Add current timezone if not in the list
            !timezoneOptions.some((tz) => tz.value === timezone)
              ? [...timezoneOptions, { value: timezone, label: timezone }]
              : timezoneOptions
          }
          size="sm"
          className="flex-1 border-none bg-transparent text-sm shadow-none focus:ring-0"
        />
        <span className="shrink-0 text-gray-400">{currentTimeInTimezone}</span>
      </div>
    </div>
  )
}

// Helper function to format date as YYYY-MM-DD
function formatDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}
