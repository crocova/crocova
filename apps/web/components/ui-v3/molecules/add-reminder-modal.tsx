"use client"

import { useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { Form } from "../atoms/form"
import { Input } from "../atoms/input"
import { Modal, ModalFooter } from "./modal"

interface AddReminderModalProps {
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onAdd: (hoursBefore: number) => void
  readonly existingReminders: number[]
}

type TimeUnit = "minutes" | "hours" | "days"

export function AddReminderModal({
  isOpen,
  onClose,
  onAdd,
  existingReminders,
}: AddReminderModalProps) {
  const t = useTranslations()
  const [value, setValue] = useState("")
  const [unit, setUnit] = useState<TimeUnit>("hours")
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const numValue = parseFloat(value)
    if (isNaN(numValue) || numValue <= 0) {
      setError(t("reminders.invalidTime"))
      return
    }

    // Convert to hours
    let hoursBefore: number
    switch (unit) {
      case "minutes":
        hoursBefore = numValue / 60
        break
      case "days":
        hoursBefore = numValue * 24
        break
      default:
        hoursBefore = numValue
    }

    // Validate range (5 minutes to 7 days)
    if (hoursBefore < 0.083) {
      setError(t("reminders.minTimeError"))
      return
    }
    if (hoursBefore > 168) {
      setError(t("reminders.maxTimeError"))
      return
    }

    // Check for duplicates (with some tolerance for floating point)
    const isDuplicate = existingReminders.some((r) => Math.abs(r - hoursBefore) < 0.01)
    if (isDuplicate) {
      setError(t("reminders.duplicateError"))
      return
    }

    onAdd(hoursBefore)
    setValue("")
    setUnit("hours")
    onClose()
  }

  const handleClose = () => {
    setValue("")
    setUnit("hours")
    setError(null)
    onClose()
  }

  const units: { value: TimeUnit; label: string }[] = [
    { value: "minutes", label: t("reminders.minutes") },
    { value: "hours", label: t("reminders.hours") },
    { value: "days", label: t("reminders.days") },
  ]

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t("reminders.addCustom")} size="sm">
      <Form onSubmit={handleSubmit}>
        <div className="space-y-4">
          {/* Label */}
          <p className="text-sm font-medium text-gray-700">{t("reminders.sendReminderAt")}</p>

          {/* Number Input - Full width, centered */}
          <Input
            type="number"
            min="1"
            step="any"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setError(null)
            }}
            placeholder="2"
            className="w-full text-center text-lg"
            autoFocus
          />

          {/* Unit Selector - Segmented control style */}
          <div
            role="group"
            aria-label={t("reminders.timeUnit")}
            className="inline-flex w-full rounded-md border border-gray-200 bg-gray-50 p-1"
          >
            {units.map((u) => (
              <Button
                key={u.value}
                type="button"
                variant="ghost"
                onClick={() => setUnit(u.value)}
                aria-pressed={unit === u.value}
                className={cn(
                  "flex-1 rounded-md px-3 py-2 text-sm font-medium transition-all duration-150",
                  unit === u.value
                    ? "bg-[#a800b7] text-white shadow-sm hover:bg-[#a800b7] hover:text-white"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                )}
              >
                {u.label}
              </Button>
            ))}
          </div>

          {/* Helper text */}
          <p className="text-center text-sm text-gray-500">{t("reminders.beforeInterview")}</p>

          {/* Error */}
          {error && <p className="text-center text-sm text-red-600">{error}</p>}
        </div>

        <ModalFooter>
          <Button type="button" variant="outline" onClick={handleClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={!value}>
            {t("reminders.addReminder")}
          </Button>
        </ModalFooter>
      </Form>
    </Modal>
  )
}
