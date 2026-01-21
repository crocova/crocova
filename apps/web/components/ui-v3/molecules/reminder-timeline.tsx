"use client"

import { useMemo } from "react"

import { AnimatePresence, motion } from "framer-motion"

import { cn } from "@/lib/utils"
import { formatReminderTime, type ReminderTime } from "@/types/reminder-settings"

interface ReminderTimelineProps {
  readonly reminders: ReminderTime[]
}

export function ReminderTimeline({ reminders }: ReminderTimelineProps) {
  // Sort reminders by time (descending - furthest first)
  const sortedReminders = useMemo(() => {
    return [...reminders].sort((a, b) => b.hoursBefore - a.hoursBefore)
  }, [reminders])

  // Calculate evenly spaced positions
  const reminderPositions = useMemo(() => {
    const count = sortedReminders.length
    if (count === 0) return []

    // Reserve rightmost 15% for interview marker
    const availableWidth = 85
    const segmentWidth = availableWidth / count

    return sortedReminders.map((r, index) => ({
      hoursBefore: r.hoursBefore,
      // Center each marker in its segment
      position: segmentWidth * index + segmentWidth / 2,
      label: formatReminderTime(r.hoursBefore),
    }))
  }, [sortedReminders])

  return (
    <div className="relative py-6">
      {/* Timeline container */}
      <div className="relative h-12">
        {/* Timeline line */}
        <div className="absolute top-1/2 right-0 left-0 h-0.5 -translate-y-1/2 bg-gray-200" />

        {/* Active portion - from first reminder to interview */}
        {sortedReminders.length > 0 && (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "auto" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-[#a800b7]/40"
            style={{
              left: `${reminderPositions[0]?.position || 0}%`,
              right: "7.5%", // Stop at interview marker
            }}
          />
        )}

        {/* Reminder dots - evenly spaced */}
        <AnimatePresence mode="popLayout">
          {reminderPositions.map((reminder) => (
            <motion.div
              key={reminder.hoursBefore}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${reminder.position}%` }}
            >
              {/* Dot */}
              <div
                className={cn(
                  "h-3 w-3 rounded-full border-2",
                  "border-white bg-[#a800b7] shadow-sm"
                )}
              />
              {/* Label */}
              <div
                className={cn(
                  "absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap",
                  "text-xs text-gray-600"
                )}
              >
                {reminder.label}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Interview marker - fixed at right */}
        <div className="absolute top-1/2 right-0 -translate-y-1/2">
          <div
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-full",
              "border-2 border-white bg-green-500 shadow"
            )}
          >
            <svg
              className="h-3 w-3 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div
            className={cn(
              "absolute top-7 left-1/2 -translate-x-1/2 whitespace-nowrap",
              "text-xs font-medium text-green-600"
            )}
          >
            Interview
          </div>
        </div>
      </div>
    </div>
  )
}
