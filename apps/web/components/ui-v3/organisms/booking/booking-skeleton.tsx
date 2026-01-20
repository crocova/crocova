"use client"

import { SkeletonBox } from "@/components/ui-v3/molecules/loading-skeleton"
import { cn } from "@/lib/utils"

interface BookingSkeletonProps {
  readonly className?: string
}

/**
 * Skeleton for BookingInfoPanel - matches the left panel with company logo,
 * interviewer info, title, duration, and description.
 */
export function BookingInfoPanelSkeleton({ className }: BookingSkeletonProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      {/* Company Logo placeholder */}
      <div className="mb-8 flex justify-center">
        <SkeletonBox className="h-16 w-36" />
      </div>

      {/* Interview Title */}
      <SkeletonBox className="mb-6 h-8 w-48" />

      {/* Interviewer section */}
      <div className="mb-6">
        <SkeletonBox className="mb-2 h-3 w-28" />
        <div className="flex items-center gap-3">
          <SkeletonBox className="h-10 w-10 rounded-full" />
          <div className="space-y-1.5">
            <SkeletonBox className="h-4 w-32" />
            <SkeletonBox className="h-3 w-24" />
          </div>
        </div>
      </div>

      {/* Duration section */}
      <div className="mb-6">
        <SkeletonBox className="mb-2 h-3 w-16" />
        <div className="flex items-center gap-2">
          <SkeletonBox className="h-4 w-4 rounded" />
          <SkeletonBox className="h-4 w-16" />
        </div>
      </div>

      {/* Description placeholder */}
      <div className="space-y-2">
        <SkeletonBox className="h-4 w-full" />
        <SkeletonBox className="h-4 w-5/6" />
        <SkeletonBox className="h-4 w-4/6" />
      </div>
    </div>
  )
}

/**
 * Skeleton for BookingCalendar - matches the calendar with month header,
 * weekday labels, day grid, and timezone selector.
 */
export function BookingCalendarSkeleton({ className }: BookingSkeletonProps) {
  return (
    <div className={className}>
      {/* Section heading */}
      <SkeletonBox className="mb-6 h-7 w-52" />

      {/* Month navigation */}
      <div className="mb-4 flex items-center justify-between">
        <SkeletonBox className="h-5 w-32" />
        <div className="flex items-center gap-1">
          <SkeletonBox className="h-9 w-9 rounded-lg" />
          <SkeletonBox className="h-9 w-9 rounded-lg" />
        </div>
      </div>

      {/* Weekday labels */}
      <div className="mb-3 grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <SkeletonBox key={i} className="mx-auto h-4 w-4" />
        ))}
      </div>

      {/* Calendar grid (6 rows × 7 days = 42 cells) */}
      <div className="mb-6 grid grid-cols-7 gap-1.5">
        {Array.from({ length: 42 }).map((_, i) => (
          <SkeletonBox key={i} className="h-12 w-full rounded-lg" />
        ))}
      </div>

      {/* Timezone selector */}
      <div className="flex items-center gap-2">
        <SkeletonBox className="h-4 w-4 rounded" />
        <SkeletonBox className="h-9 flex-1 rounded" />
        <SkeletonBox className="h-4 w-16" />
      </div>
    </div>
  )
}

/**
 * Skeleton for BookingTimeSlots - matches the right panel with date header,
 * time slot buttons, and confirm button.
 */
export function BookingTimeSlotsSkeleton({ className }: BookingSkeletonProps) {
  return (
    <div className={cn("flex flex-1 flex-col", className)}>
      {/* Date header */}
      <SkeletonBox className="mb-4 h-7 w-40" />

      {/* Time slot buttons (5 visible slots) */}
      <div className="max-h-[320px] space-y-2 pr-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonBox key={i} className="h-[54px] w-full rounded-lg" />
        ))}
      </div>

      {/* Confirm button at bottom */}
      <SkeletonBox className="mt-auto h-11 w-full rounded-lg" />
    </div>
  )
}
