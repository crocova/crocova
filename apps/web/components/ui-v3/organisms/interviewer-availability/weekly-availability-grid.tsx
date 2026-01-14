"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { AvailabilityWindowInput } from "@/types/interview-template"

import { Button } from "../../atoms/button"
import { CloseIcon, PlusIcon } from "../../atoms/icons"
import { Select } from "../../atoms/select"

// Days of the week (0 = Sunday, 6 = Saturday)
const DAYS_OF_WEEK = [0, 1, 2, 3, 4, 5, 6] as const

// Common time slots (in 30-minute increments) as SelectOption format
const TIME_SLOT_OPTIONS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
].map((time) => ({ value: time, label: time }))

interface TimeSlotInputProps {
  readonly startTime: string
  readonly endTime: string
  readonly onStartTimeChange: (time: string) => void
  readonly onEndTimeChange: (time: string) => void
  readonly onRemove: () => void
  readonly disabled?: boolean
}

function TimeSlotInput({
  startTime,
  endTime,
  onStartTimeChange,
  onEndTimeChange,
  onRemove,
  disabled,
}: TimeSlotInputProps) {
  const t = useTranslations()

  return (
    <div className="flex items-center gap-2">
      <Select
        options={TIME_SLOT_OPTIONS}
        value={startTime}
        onChange={(e) => onStartTimeChange(e.target.value)}
        disabled={disabled}
        size="sm"
        className="w-24"
      />
      <span className="text-gray-400">{t("availability.to")}</span>
      <Select
        options={TIME_SLOT_OPTIONS}
        value={endTime}
        onChange={(e) => onEndTimeChange(e.target.value)}
        disabled={disabled}
        size="sm"
        className="w-24"
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onRemove}
        disabled={disabled}
        className="p-1 text-gray-400 hover:text-red-500"
      >
        <CloseIcon size="xs" />
      </Button>
    </div>
  )
}

interface DayAvailabilityProps {
  readonly day: number
  readonly windows: AvailabilityWindowInput[]
  readonly onAddWindow: () => void
  readonly onRemoveWindow: (index: number) => void
  readonly onUpdateWindow: (index: number, field: "startTime" | "endTime", value: string) => void
  readonly disabled?: boolean
}

function DayAvailability({
  day,
  windows,
  onAddWindow,
  onRemoveWindow,
  onUpdateWindow,
  disabled,
}: DayAvailabilityProps) {
  const t = useTranslations()
  const dayWindows = windows.filter((w) => w.dayOfWeek === day)

  const dayNames = [
    t("availability.days.sunday"),
    t("availability.days.monday"),
    t("availability.days.tuesday"),
    t("availability.days.wednesday"),
    t("availability.days.thursday"),
    t("availability.days.friday"),
    t("availability.days.saturday"),
  ]

  const handleAdd = () => {
    onAddWindow()
  }

  return (
    <div className="flex items-start gap-4 border-b border-gray-100 py-3 last:border-b-0">
      <div className="w-24 shrink-0">
        <span className="text-sm font-medium text-gray-700">{dayNames[day]}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        {dayWindows.length === 0 ? (
          <span className="text-sm text-gray-400">{t("availability.notAvailable")}</span>
        ) : (
          dayWindows.map((window) => {
            const windowIndex = windows.findIndex(
              (w) =>
                w.dayOfWeek === day &&
                w.startTime === window.startTime &&
                w.endTime === window.endTime
            )
            return (
              <TimeSlotInput
                key={`${day}-${window.startTime}-${window.endTime}`}
                startTime={window.startTime}
                endTime={window.endTime}
                onStartTimeChange={(time) => onUpdateWindow(windowIndex, "startTime", time)}
                onEndTimeChange={(time) => onUpdateWindow(windowIndex, "endTime", time)}
                onRemove={() => onRemoveWindow(windowIndex)}
                disabled={disabled}
              />
            )
          })
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleAdd}
          disabled={disabled}
          className="w-fit text-purple-600 hover:text-purple-700"
        >
          <PlusIcon size="xs" />
          <span className="ml-1">{t("availability.addTimeSlot")}</span>
        </Button>
      </div>
    </div>
  )
}

interface WeeklyAvailabilityGridProps {
  readonly windows: AvailabilityWindowInput[]
  readonly onChange: (windows: AvailabilityWindowInput[]) => void
  readonly disabled?: boolean
  readonly className?: string
}

export function WeeklyAvailabilityGrid({
  windows,
  onChange,
  disabled,
  className,
}: WeeklyAvailabilityGridProps) {
  const handleAddWindow = (day: number) => {
    const newWindow: AvailabilityWindowInput = {
      dayOfWeek: day,
      startTime: "09:00",
      endTime: "17:00",
    }
    onChange([...windows, newWindow])
  }

  const handleRemoveWindow = (index: number) => {
    const newWindows = [...windows]
    newWindows.splice(index, 1)
    onChange(newWindows)
  }

  const handleUpdateWindow = (index: number, field: "startTime" | "endTime", value: string) => {
    const newWindows = [...windows]
    newWindows[index] = { ...newWindows[index], [field]: value }
    onChange(newWindows)
  }

  return (
    <div className={cn("rounded-lg border border-gray-200 bg-white p-4", className)}>
      {DAYS_OF_WEEK.map((day) => (
        <DayAvailability
          key={day}
          day={day}
          windows={windows}
          onAddWindow={() => handleAddWindow(day)}
          onRemoveWindow={handleRemoveWindow}
          onUpdateWindow={handleUpdateWindow}
          disabled={disabled}
        />
      ))}
    </div>
  )
}
