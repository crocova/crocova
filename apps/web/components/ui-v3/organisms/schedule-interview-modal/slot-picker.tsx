"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { AvailableSlotDto } from "@/types/interview-template"

import { Button } from "../../atoms/button"
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon } from "../../atoms/icons"
import { SlotButton } from "../../atoms/slot-button"

interface SlotPickerProps {
  readonly slots: AvailableSlotDto[]
  readonly selectedSlot?: AvailableSlotDto | null
  readonly onSelectSlot: (slot: AvailableSlotDto) => void
  readonly timezone?: string
  readonly isLoading?: boolean
  readonly className?: string
}

export function SlotPicker({
  slots,
  selectedSlot,
  onSelectSlot,
  timezone,
  isLoading,
  className,
}: SlotPickerProps) {
  const t = useTranslations()

  // Helper to get YYYY-MM-DD in the target timezone
  // This ensures slots are grouped by the date they appear in the display timezone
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

  // Group slots by date in the display timezone
  const slotsByDate = useMemo(() => {
    const grouped: Record<string, AvailableSlotDto[]> = {}
    slots.forEach((slot) => {
      const date = getDateInTimezone(slot.startTime)
      if (!grouped[date]) {
        grouped[date] = []
      }
      grouped[date].push(slot)
    })
    // Sort slots within each date
    Object.keys(grouped).forEach((date) => {
      grouped[date].sort(
        (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      )
    })
    return grouped
  }, [slots, getDateInTimezone])

  // Get available dates
  const availableDates = useMemo(() => {
    return Object.keys(slotsByDate).sort((a, b) => a.localeCompare(b))
  }, [slotsByDate])

  // Initialize selectedDate to first available date
  const [selectedDate, setSelectedDate] = useState<string | null>(() => {
    if (slots.length > 0) {
      return getDateInTimezone(slots[0].startTime)
    }
    return getDateInTimezone(new Date().toISOString())
  })

  // Re-sync selectedDate when slots change (e.g., async load)
  useEffect(() => {
    if (availableDates.length === 0) return
    if (!selectedDate || !availableDates.includes(selectedDate)) {
      setSelectedDate(availableDates[0])
    }
  }, [availableDates, selectedDate])

  // Get slots for selected date
  const slotsForDate = useMemo(() => {
    return selectedDate ? slotsByDate[selectedDate] || [] : []
  }, [selectedDate, slotsByDate])

  // Navigate to previous/next date
  const currentDateIndex = selectedDate ? availableDates.indexOf(selectedDate) : -1

  const handlePrevDate = () => {
    if (currentDateIndex > 0) {
      setSelectedDate(availableDates[currentDateIndex - 1])
    }
  }

  const handleNextDate = () => {
    if (currentDateIndex < availableDates.length - 1) {
      setSelectedDate(availableDates[currentDateIndex + 1])
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr + "T12:00:00") // Add time to avoid timezone issues
    return date.toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    })
  }

  const formatTime = (isoString: string) => {
    const date = new Date(isoString)
    return date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone,
    })
  }

  if (isLoading) {
    return (
      <div className={cn("flex flex-col items-center justify-center py-12", className)}>
        <ClockIcon size="lg" className="animate-spin text-purple-600" />
        <p className="mt-3 text-sm text-gray-500">{t("scheduling.portal.loading")}</p>
      </div>
    )
  }

  if (slots.length === 0) {
    return (
      <div className={cn("flex flex-col items-center justify-center py-12", className)}>
        <ClockIcon size="lg" className="text-gray-300" />
        <p className="mt-3 text-sm text-gray-500">{t("scheduling.portal.noSlotsAvailable")}</p>
        <p className="text-xs text-gray-400">{t("scheduling.portal.selectAnotherDate")}</p>
      </div>
    )
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Date navigation */}
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handlePrevDate}
          disabled={currentDateIndex <= 0}
          className="p-1"
        >
          <ChevronLeftIcon size="sm" />
        </Button>
        <div className="text-center">
          <span className="font-medium text-gray-900">
            {selectedDate ? formatDate(selectedDate) : t("scheduling.portal.selectDate")}
          </span>
          <span className="ml-2 text-sm text-gray-500">
            ({slotsForDate.length}{" "}
            {t("scheduling.portal.slotsAvailable", { count: slotsForDate.length })})
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleNextDate}
          disabled={currentDateIndex >= availableDates.length - 1}
          className="p-1"
        >
          <ChevronRightIcon size="sm" />
        </Button>
      </div>

      {/* Date pills */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {availableDates.slice(0, 7).map((date) => {
          const dateObj = new Date(date + "T12:00:00")
          const isSelected = date === selectedDate
          return (
            <SlotButton
              key={date}
              onClick={() => setSelectedDate(date)}
              isSelected={isSelected}
              variant="date"
            >
              <span className="text-xs font-medium uppercase">
                {dateObj.toLocaleDateString(undefined, { weekday: "short" })}
              </span>
              <span className="text-lg font-semibold">{dateObj.getDate()}</span>
            </SlotButton>
          )
        })}
      </div>

      {/* Time slots grid */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {slotsForDate.map((slot) => {
          const isSelected =
            selectedSlot?.startTime === slot.startTime && selectedSlot?.memberId === slot.memberId
          return (
            <SlotButton
              key={`${slot.startTime}-${slot.memberId}`}
              onClick={() => onSelectSlot(slot)}
              isSelected={isSelected}
              variant="time"
            >
              <span className="font-medium">{formatTime(slot.startTime)}</span>
              {slot.interviewerName && (
                <span className="mt-1 truncate text-xs text-gray-500">
                  {slot.interviewerName.split(" ")[0]}
                </span>
              )}
            </SlotButton>
          )
        })}
      </div>

      {/* Selected slot summary */}
      {selectedSlot && (
        <div className="rounded-lg border border-purple-200 bg-purple-50 p-3">
          <p className="text-sm font-medium text-purple-900">
            {t("scheduling.portal.selectTime")}: {formatTime(selectedSlot.startTime)} -{" "}
            {formatTime(selectedSlot.endTime)}
          </p>
          {selectedSlot.interviewerName && (
            <p className="text-sm text-purple-700">
              {t("calendar.interviewer")}: {selectedSlot.interviewerName}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
