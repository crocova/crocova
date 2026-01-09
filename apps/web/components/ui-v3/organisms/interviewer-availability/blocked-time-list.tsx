"use client"

import { useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { InterviewerBlockedTimeDto } from "@/types/interview-template"

import { Button } from "../../atoms/button"
import { Form } from "../../atoms/form"
import { CalendarIcon, CloseIcon, PlusIcon, TrashIcon } from "../../atoms/icons"
import { Input } from "../../atoms/input"
import { Label } from "../../atoms/label"

interface AddBlockedTimeFormProps {
  readonly onAdd: (startTime: string, endTime: string, reason?: string) => void
  readonly onCancel: () => void
  readonly isLoading?: boolean
}

function AddBlockedTimeForm({ onAdd, onCancel, isLoading }: AddBlockedTimeFormProps) {
  const t = useTranslations()
  const [startDate, setStartDate] = useState("")
  const [startTime, setStartTime] = useState("09:00")
  const [endDate, setEndDate] = useState("")
  const [endTime, setEndTime] = useState("17:00")
  const [reason, setReason] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!startDate || !endDate) return

    // Parse local datetime and convert to ISO string (UTC)
    const startLocal = new Date(`${startDate}T${startTime}:00`)
    const endLocal = new Date(`${endDate}T${endTime}:00`)

    // Validate that end time is after start time
    if (endLocal <= startLocal) {
      // End time must be after start time - silently reject
      // (In a production app, you'd show a user-friendly error message)
      return
    }

    // Convert to ISO strings for consistent backend handling
    onAdd(startLocal.toISOString(), endLocal.toISOString(), reason || undefined)
  }

  return (
    <Form
      onSubmit={handleSubmit}
      spacing="sm"
      className="rounded-lg border border-gray-200 bg-gray-50 p-4"
    >
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium text-gray-700">
          {t("availability.addBlockedTime")}
        </Label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          className="p-1 text-gray-400 hover:text-gray-600"
        >
          <CloseIcon size="sm" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-xs text-gray-500">{t("availability.startDateTime")}</Label>
          <div className="flex gap-2">
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="flex-1"
              required
            />
            <Input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-24"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-gray-500">{t("availability.endDateTime")}</Label>
          <div className="flex gap-2">
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="flex-1"
              required
            />
            <Input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-24"
              required
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-gray-500">{t("availability.reason")}</Label>
        <Input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t("availability.reasonPlaceholder")}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button
          type="submit"
          variant="default"
          size="sm"
          disabled={isLoading || !startDate || !endDate}
        >
          {t("common.add")}
        </Button>
      </div>
    </Form>
  )
}

interface BlockedTimeItemProps {
  readonly blockedTime: InterviewerBlockedTimeDto
  readonly onRemove: (id: string) => void
  readonly isRemoving?: boolean
}

function BlockedTimeItem({ blockedTime, onRemove, isRemoving }: BlockedTimeItemProps) {
  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString)
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
          <CalendarIcon size="sm" className="text-red-600" />
        </div>
        <div>
          <div className="text-sm font-medium text-gray-900">
            {formatDateTime(blockedTime.startTime)} - {formatDateTime(blockedTime.endTime)}
          </div>
          {blockedTime.reason && <div className="text-xs text-gray-500">{blockedTime.reason}</div>}
        </div>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onRemove(blockedTime.id)}
        disabled={isRemoving}
        className="text-gray-400 hover:text-red-500"
      >
        <TrashIcon size="sm" />
      </Button>
    </div>
  )
}

interface BlockedTimeListProps {
  readonly blockedTimes: InterviewerBlockedTimeDto[]
  readonly onAdd: (startTime: string, endTime: string, reason?: string) => void
  readonly onRemove: (id: string) => void
  readonly isAdding?: boolean
  readonly removingId?: string | null
  readonly className?: string
}

export function BlockedTimeList({
  blockedTimes,
  onAdd,
  onRemove,
  isAdding,
  removingId,
  className,
}: BlockedTimeListProps) {
  const t = useTranslations()
  const [showAddForm, setShowAddForm] = useState(false)

  const handleAdd = (startTime: string, endTime: string, reason?: string) => {
    onAdd(startTime, endTime, reason)
    setShowAddForm(false)
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium text-gray-700">
          {t("availability.blockedTimes")}
        </Label>
        {!showAddForm && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowAddForm(true)}
            className="text-purple-600 hover:text-purple-700"
          >
            <PlusIcon size="xs" />
            <span className="ml-1">{t("availability.addBlockedTime")}</span>
          </Button>
        )}
      </div>

      {showAddForm && (
        <AddBlockedTimeForm
          onAdd={handleAdd}
          onCancel={() => setShowAddForm(false)}
          isLoading={isAdding}
        />
      )}

      {blockedTimes.length === 0 && !showAddForm ? (
        <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 p-4 text-center">
          <p className="text-sm text-gray-500">{t("availability.noBlockedTimes")}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {blockedTimes.map((bt) => (
            <BlockedTimeItem
              key={bt.id}
              blockedTime={bt}
              onRemove={onRemove}
              isRemoving={removingId === bt.id}
            />
          ))}
        </div>
      )}
    </div>
  )
}
