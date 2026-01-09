"use client"

import { useCallback, useEffect, useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { AvailableSlotDto, GetAvailableSlotsQuery } from "@/types/interview-template"

import { Button } from "../../atoms/button"
import { Heading } from "../../atoms/heading"
import { CalendarIcon, ClockIcon } from "../../atoms/icons"
import { Label } from "../../atoms/label"
import { SearchableSelect } from "../../atoms/searchable-select"
import { Modal, ModalBody, ModalFooter } from "../../molecules/modal"
import { SlotPicker } from "./slot-picker"

interface ScheduleInterviewModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onSchedule: (slot: AvailableSlotDto) => Promise<void>
  readonly fetchSlots: (query: GetAvailableSlotsQuery) => Promise<AvailableSlotDto[]>
  readonly poolId: string
  readonly duration?: number // in minutes
  readonly candidateName?: string
  readonly interviewTitle?: string
  readonly className?: string
}

/*
 * Common timezones - static IANA timezone identifiers with standard abbreviations.
 * These labels are international standards (e.g., "ET" for Eastern Time, "JST" for Japan Standard Time)
 * and should NOT be translated as they are technical identifiers, not user-facing content.
 */
/* eslint-disable crocova/no-hardcoded-text */
const TIMEZONES = [
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Central European (CET)" },
  { value: "Asia/Tokyo", label: "Japan (JST)" },
]
/* eslint-enable crocova/no-hardcoded-text */

export function ScheduleInterviewModal({
  isOpen,
  onClose,
  onSchedule,
  fetchSlots,
  poolId,
  duration = 60,
  candidateName,
  interviewTitle,
  className,
}: ScheduleInterviewModalProps) {
  const t = useTranslations()
  const [slots, setSlots] = useState<AvailableSlotDto[]>([])
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlotDto | null>(null)
  const [timezone, setTimezone] = useState(() => {
    if (typeof Intl !== "undefined") {
      return Intl.DateTimeFormat().resolvedOptions().timeZone
    }
    return "America/New_York"
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isScheduling, setIsScheduling] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Helper to format date as YYYY-MM-DD in a specific timezone
  const formatDateInTimezone = useCallback((date: Date, tz: string) => {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date)
  }, [])

  // Calculate date range (next 14 days) in the selected timezone
  const getDateRange = useCallback(() => {
    const now = new Date()
    const endDate = new Date(now)
    endDate.setDate(endDate.getDate() + 14)
    return {
      startDate: formatDateInTimezone(now, timezone),
      endDate: formatDateInTimezone(endDate, timezone),
    }
  }, [formatDateInTimezone, timezone])

  // Load available slots
  const loadSlots = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const { startDate, endDate } = getDateRange()
      const availableSlots = await fetchSlots({
        poolId,
        startDate,
        endDate,
        duration,
        timezone,
      })
      setSlots(availableSlots)
    } catch (err) {
      setError(err instanceof Error ? err.message : t("scheduling.portal.error"))
    } finally {
      setIsLoading(false)
    }
  }, [fetchSlots, poolId, duration, timezone, getDateRange, t])

  // Load slots when modal opens or timezone changes
  useEffect(() => {
    if (isOpen) {
      loadSlots()
      setSelectedSlot(null)
    }
  }, [isOpen, loadSlots])

  const handleSchedule = async () => {
    if (!selectedSlot) return

    setIsScheduling(true)
    setError(null)
    try {
      await onSchedule(selectedSlot)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : t("scheduling.portal.error"))
    } finally {
      setIsScheduling(false)
    }
  }

  const handleTimezoneChange = (newTimezone: string) => {
    setTimezone(newTimezone)
    setSelectedSlot(null)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      className={cn("max-w-2xl", className)}
      title={t("scheduling.portal.title")}
    >
      <ModalBody>
        {/* Interview info header */}
        <div className="mb-6 rounded-lg bg-gray-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
              <CalendarIcon size="sm" className="text-purple-600" />
            </div>
            <div>
              {interviewTitle && (
                <Heading level={4} size="sm" className="text-gray-900">
                  {interviewTitle}
                </Heading>
              )}
              {candidateName && (
                <p className="text-sm text-gray-600">
                  {t("calendar.candidate")}: {candidateName}
                </p>
              )}
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <ClockIcon size="xs" />
                <span>
                  {duration} {t("calendar.duration", { duration })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Timezone selector */}
        <div className="mb-4">
          <Label className="mb-2 block text-sm font-medium text-gray-700">
            {t("scheduling.portal.timezone")}
          </Label>
          <SearchableSelect
            value={timezone}
            onChange={(value) => handleTimezoneChange(value as string)}
            options={
              TIMEZONES.find((tz) => tz.value === timezone)
                ? TIMEZONES
                : [...TIMEZONES, { value: timezone, label: timezone }]
            }
            placeholder={t("scheduling.portal.selectTimezone")}
            searchPlaceholder={t("account.searchTimezone")}
            size="sm"
          />
        </div>

        {/* Error message */}
        {error && <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        {/* Slot picker */}
        <SlotPicker
          slots={slots}
          selectedSlot={selectedSlot}
          onSelectSlot={setSelectedSlot}
          timezone={timezone}
          isLoading={isLoading}
        />
      </ModalBody>

      <ModalFooter>
        <Button type="button" variant="outline" onClick={onClose} disabled={isScheduling}>
          {t("common.cancel")}
        </Button>
        <Button
          type="button"
          variant="default"
          onClick={handleSchedule}
          disabled={!selectedSlot || isScheduling}
        >
          {isScheduling ? (
            <>
              <ClockIcon size="sm" className="animate-spin" />
              <span className="ml-2">{t("scheduling.portal.confirming")}</span>
            </>
          ) : (
            t("scheduling.portal.confirm")
          )}
        </Button>
      </ModalFooter>
    </Modal>
  )
}

export { SlotPicker } from "./slot-picker"
