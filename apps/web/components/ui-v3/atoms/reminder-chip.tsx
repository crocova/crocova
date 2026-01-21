"use client"

import { motion } from "framer-motion"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { formatReminderTime } from "@/types/reminder-settings"

import { CheckIcon, ClockIcon, CloseIcon } from "./icons"

interface ReminderChipProps {
  readonly hoursBefore: number
  readonly selected: boolean
  readonly onToggle: () => void
  readonly onRemove?: () => void
  readonly isCustom?: boolean
  readonly disabled?: boolean
}

export function ReminderChip({
  hoursBefore,
  selected,
  onToggle,
  onRemove,
  isCustom = false,
  disabled = false,
}: ReminderChipProps) {
  const t = useTranslations()
  const label = formatReminderTime(hoursBefore)

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      whileTap={{ scale: 0.97 }}
      className={cn(
        "group relative flex items-center gap-2 rounded-sm border px-4 py-3",
        "text-sm font-medium transition-all duration-200",
        "focus:ring-2 focus:ring-[#a800b7] focus:ring-offset-2 focus:outline-none",
        disabled && "cursor-not-allowed opacity-50",
        selected
          ? "border-[#a800b7]/30 bg-[#a800b7]/5 text-[#a800b7]"
          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50"
      )}
    >
      {/* Selection indicator */}
      <span
        className={cn(
          "flex h-5 w-5 items-center justify-center rounded-full transition-all duration-200",
          selected ? "bg-[#a800b7] text-white" : "border border-gray-300 bg-white text-transparent"
        )}
      >
        {selected ? <CheckIcon size="xs" /> : <ClockIcon size="xs" className="text-gray-400" />}
      </span>

      {/* Label */}
      <span>{label}</span>

      {/* Remove button for custom reminders */}
      {isCustom && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className={cn(
            "ml-1 flex h-5 w-5 items-center justify-center rounded-full",
            "text-gray-400 transition-colors duration-150",
            "hover:bg-red-100 hover:text-red-600",
            "opacity-0 group-hover:opacity-100"
          )}
          aria-label={t("reminders.removeReminder")}
        >
          <CloseIcon size="xs" />
        </button>
      )}
    </motion.button>
  )
}
