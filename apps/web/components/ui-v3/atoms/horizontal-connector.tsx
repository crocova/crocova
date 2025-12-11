"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { PlusIcon } from "./icons"

interface HorizontalConnectorProps {
  readonly onInsert?: () => void
  readonly showInsertButton?: boolean
  readonly className?: string
}

export function HorizontalConnector({
  onInsert,
  showInsertButton = true,
  className,
}: HorizontalConnectorProps) {
  const t = useTranslations()

  return (
    <div className={cn("group relative flex items-center px-1", className)}>
      {/* Horizontal line with arrow */}
      <div className="flex items-center">
        <div className="h-0.5 w-6 bg-gray-300" />
        <svg className="-ml-0.5 h-3 w-3 text-gray-300" viewBox="0 0 12 12" fill="currentColor">
          <path d="M4 2l6 4-6 4V2z" />
        </svg>
      </div>

      {/* Insert button (appears on hover) */}
      {showInsertButton && onInsert && (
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
