"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { LockIcon, PlusIcon } from "./icons"

interface HorizontalConnectorProps {
  readonly onInsert?: () => void
  readonly showInsertButton?: boolean
  readonly requiresApproval?: boolean
  readonly className?: string
}

export function HorizontalConnector({
  onInsert,
  showInsertButton = true,
  requiresApproval = false,
  className,
}: HorizontalConnectorProps) {
  const t = useTranslations()

  return (
    <div className={cn("group relative flex w-16 items-center", className)}>
      {/* Horizontal line with arrow - line stretches to fill available space */}
      <div className="flex flex-1 items-center">
        {/* Line - dashed purple when gated, solid gray otherwise */}
        {/* Uses flex-1 to stretch and fill space between nodes */}
        <div
          className={cn(
            "min-w-4 flex-1",
            requiresApproval
              ? "h-0 border-t-2 border-dashed border-purple-400"
              : "h-0.5 bg-gray-300"
          )}
        />
        {/* Arrow head - purple when gated */}
        <svg
          className={cn(
            "-ml-0.5 h-3 w-3 shrink-0",
            requiresApproval ? "text-purple-400" : "text-gray-300"
          )}
          viewBox="0 0 12 12"
          fill="currentColor"
        >
          <path d="M4 2l6 4-6 4V2z" />
        </svg>
      </div>

      {/* Gate indicator with tooltip - shows when approval is required (below arrow) */}
      {requiresApproval && (
        <div className="group/gate absolute top-full left-1/2 z-20 mt-1 -translate-x-1/2">
          {/* Tooltip - appears on hover */}
          <span
            className={cn(
              "absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2",
              "rounded bg-gray-900 px-2 py-1 whitespace-nowrap",
              "text-xs text-white shadow-lg",
              "opacity-0 transition-opacity group-hover/gate:opacity-100",
              "pointer-events-none"
            )}
          >
            {t("journeys.manualExecutionRequired")}
          </span>
          {/* Lock icon */}
          <div
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded-full",
              "cursor-help border border-purple-300 bg-purple-500/20"
            )}
          >
            <LockIcon size="xs" className="text-purple-600" />
          </div>
        </div>
      )}

      {/* Insert button (appears on hover) - hidden when gate is shown */}
      {showInsertButton && onInsert && !requiresApproval && (
        <button
          type="button"
          onClick={onInsert}
          className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
            "flex h-5 w-5 items-center justify-center rounded-full",
            "border border-gray-300 bg-white text-gray-400",
            "opacity-0 transition-opacity group-hover:opacity-100",
            "hover:border-[#a800b7] hover:text-[#a800b7]",
            "focus:opacity-100 focus:ring-2 focus:ring-[#a800b7] focus:ring-offset-1 focus:outline-none"
          )}
          aria-label={t("journeys.builder.insertStepHere")}
        >
          <PlusIcon size="xs" />
        </button>
      )}
    </div>
  )
}
