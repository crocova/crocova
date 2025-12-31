"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { CheckCircleIcon, ClockIcon, RotateCcwIcon, UsersIcon, WarningIcon } from "../atoms/icons"

interface JourneyMetricsBarProps {
  readonly totalApplications: number
  readonly inProgress: number
  readonly waiting: number
  readonly completed: number
  readonly uncompleted: number
  readonly className?: string
}

export function JourneyMetricsBar({
  totalApplications,
  inProgress,
  waiting,
  completed,
  uncompleted,
  className,
}: JourneyMetricsBarProps) {
  const t = useTranslations()

  return (
    <div
      className={cn(
        "flex items-center gap-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white px-4 py-3",
        className
      )}
    >
      {/* Total Applications */}
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100">
          <UsersIcon size="sm" className="text-[#a800b7]" />
        </div>
        <div>
          <p className="text-lg font-semibold text-gray-900">{totalApplications}</p>
          <p className="text-xs text-gray-500">{t("journeys.metrics.total")}</p>
        </div>
      </div>

      {/* Divider */}
      <div className="h-8 w-px bg-gray-200" />

      {/* In Progress */}
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100">
          <ClockIcon size="sm" className="text-blue-600" />
        </div>
        <div>
          <p className="text-lg font-semibold text-gray-900">{inProgress}</p>
          <p className="text-xs text-gray-500">{t("journeys.metrics.inProgress")}</p>
        </div>
      </div>

      {/* Divider */}
      <div className="h-8 w-px bg-gray-200" />

      {/* Waiting (human in the loop) */}
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
          <RotateCcwIcon size="sm" className="text-amber-600" />
        </div>
        <div>
          <p className="text-lg font-semibold text-gray-900">{waiting}</p>
          <p className="text-xs text-gray-500">{t("journeys.metrics.waiting")}</p>
        </div>
      </div>

      {/* Divider */}
      <div className="h-8 w-px bg-gray-200" />

      {/* Completed */}
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100">
          <CheckCircleIcon size="sm" className="text-green-600" />
        </div>
        <div>
          <p className="text-lg font-semibold text-gray-900">{completed}</p>
          <p className="text-xs text-gray-500">{t("journeys.metrics.completed")}</p>
        </div>
      </div>

      {/* Uncompleted - only show if > 0 */}
      {uncompleted > 0 && (
        <>
          {/* Divider */}
          <div className="h-8 w-px bg-gray-200" />

          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-100">
              <WarningIcon size="sm" className="text-red-600" />
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900">{uncompleted}</p>
              <p className="text-xs text-gray-500">{t("journeys.metrics.uncompleted")}</p>
            </div>
          </div>
        </>
      )}

      {/* Spacer for future additions like avg processing time */}
      <div className="flex-1" />
    </div>
  )
}
