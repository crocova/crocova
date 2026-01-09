"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface SlotButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Whether this slot is currently selected */
  readonly isSelected?: boolean
  /** Visual variant of the button */
  readonly variant?: "date" | "time"
  /** Children to render inside the button */
  readonly children: React.ReactNode
}

/**
 * SlotButton is a specialized button atom for date and time slot selection.
 * It supports complex multi-line layouts with conditional selected/unselected styling.
 *
 * Variants:
 * - `date`: Used for date pills with day name and date number
 * - `time`: Used for time slot selection with time and optional interviewer name
 */
const SlotButton = React.forwardRef<HTMLButtonElement, SlotButtonProps>(
  ({ className, isSelected = false, variant = "time", children, ...props }, ref) => {
    const baseStyles =
      "flex flex-col items-center text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"

    const variantStyles = {
      date: cn(
        "min-w-[60px] rounded-lg px-3 py-2 transition-colors",
        isSelected ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      ),
      time: cn(
        "rounded-lg border px-3 py-2",
        isSelected
          ? "border-purple-600 bg-purple-50 text-purple-700 ring-2 ring-purple-600"
          : "border-gray-200 bg-white text-gray-700 hover:border-purple-300 hover:bg-purple-50"
      ),
    }

    return (
      <button
        ref={ref}
        type="button"
        className={cn(baseStyles, variantStyles[variant], className)}
        {...props}
      >
        {children}
      </button>
    )
  }
)
SlotButton.displayName = "SlotButton"

export { SlotButton }
