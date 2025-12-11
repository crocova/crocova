"use client"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { GridIcon, ListIcon } from "../atoms/icons"

export type ViewMode = "list" | "cards"

interface ViewToggleProps {
  readonly value: ViewMode
  readonly onChange: (view: ViewMode) => void
  readonly className?: string
}

export function ViewToggle({ value, onChange, className }: ViewToggleProps) {
  const t = useTranslations()

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-sm border border-gray-200 bg-gray-50 p-0.5",
        className
      )}
      role="group"
      aria-label={t("common.viewMode")}
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onChange("list")}
        className={cn(
          "h-auto rounded-xs p-2 transition-all duration-150",
          value === "list"
            ? "bg-[#a800b7] text-white shadow-sm hover:bg-[#a800b7]"
            : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
        )}
        aria-label={t("jobPostings.viewList")}
        aria-pressed={value === "list"}
      >
        <ListIcon size="sm" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onChange("cards")}
        className={cn(
          "h-auto rounded-xs p-2 transition-all duration-150",
          value === "cards"
            ? "bg-[#a800b7] text-white shadow-sm hover:bg-[#a800b7]"
            : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
        )}
        aria-label={t("jobPostings.viewCards")}
        aria-pressed={value === "cards"}
      >
        <GridIcon size="sm" />
      </Button>
    </div>
  )
}
