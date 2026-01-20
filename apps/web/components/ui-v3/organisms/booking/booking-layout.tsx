"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

interface BookingLayoutProps {
  /** Left panel - Info panel content */
  readonly infoPanel: React.ReactNode
  /** Center panel - Calendar */
  readonly calendar: React.ReactNode
  /** Right panel - Time slots (includes confirm button) */
  readonly timeSlots: React.ReactNode
  /** Additional class names */
  readonly className?: string
}

/**
 * BookingLayout provides a three-column Calendly-style layout.
 * Desktop: Info panel left, calendar center, time slots right.
 * Mobile: Stacked layout.
 */
export function BookingLayout({ infoPanel, calendar, timeSlots, className }: BookingLayoutProps) {
  return (
    <div
      className={cn(
        "flex min-h-screen items-center justify-center bg-gray-50 px-2 py-4 sm:p-4 lg:p-8",
        className
      )}
    >
      <div className="w-full max-w-5xl overflow-hidden rounded-lg bg-white shadow-xl">
        {/* Three columns on desktop, stacked on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_260px]">
          {/* Left: Info Panel */}
          <div className="border-b border-gray-100 p-6 lg:border-r lg:border-b-0">{infoPanel}</div>

          {/* Center: Calendar */}
          <div className="border-b border-gray-100 p-6 lg:border-r lg:border-b-0">{calendar}</div>

          {/* Right: Time Slots */}
          <div className="flex flex-col p-6">{timeSlots}</div>
        </div>
      </div>
    </div>
  )
}
