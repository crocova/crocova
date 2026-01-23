"use client"

import { cn } from "@/lib/utils"

import { ChevronRightIcon } from "../ui-v3/atoms/icons"
import { SearchableDashboardSection } from "./hooks/useDashboardSections"

interface SectionResultItemProps {
  readonly section: SearchableDashboardSection
  readonly isSelected: boolean
  readonly onClick: () => void
  readonly onMouseEnter: () => void
}

export function SectionResultItem({
  section,
  isSelected,
  onClick,
  onMouseEnter,
}: SectionResultItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={cn(
        "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors",
        isSelected ? "bg-[#80018a]/10" : "hover:bg-gray-50"
      )}
    >
      {/* Icon with gradient background */}
      <div
        className={cn(
          "flex h-8 w-8 flex-shrink-0 items-center justify-center",
          isSelected
            ? "bg-gradient-to-br from-[#8a0194] to-[#6a0174] text-white"
            : "bg-gray-100 text-gray-500"
        )}
      >
        {section.icon}
      </div>

      {/* Title */}
      <span
        className={cn(
          "flex-1 text-sm font-medium",
          isSelected ? "text-[#80018a]" : "text-gray-900"
        )}
      >
        {section.title}
      </span>

      {/* Section badge */}
      <span
        className={cn(
          "px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase",
          isSelected ? "bg-[#80018a]/10 text-[#80018a]" : "bg-gray-100 text-gray-500"
        )}
      >
        Section
      </span>

      {/* Arrow indicator */}
      <ChevronRightIcon
        size="xs"
        className={cn(
          "flex-shrink-0 transition-transform",
          isSelected ? "translate-x-0.5 text-[#80018a]" : "text-gray-400"
        )}
      />
    </button>
  )
}

// Compact version for quick navigation
interface CompactSectionItemProps {
  readonly section: SearchableDashboardSection
  readonly isSelected: boolean
  readonly onClick: () => void
  readonly onMouseEnter: () => void
}

export function CompactSectionItem({
  section,
  isSelected,
  onClick,
  onMouseEnter,
}: CompactSectionItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={cn(
        "flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors",
        isSelected ? "bg-[#80018a]/10" : "hover:bg-gray-50"
      )}
    >
      <div
        className={cn(
          "flex h-6 w-6 flex-shrink-0 items-center justify-center",
          isSelected
            ? "bg-gradient-to-br from-[#8a0194] to-[#6a0174] text-white"
            : "bg-gray-100 text-gray-500"
        )}
      >
        <div className="scale-90">{section.icon}</div>
      </div>
      <span
        className={cn(
          "flex-1 truncate text-sm",
          isSelected ? "font-medium text-[#80018a]" : "text-gray-700"
        )}
      >
        {section.title}
      </span>
      <ChevronRightIcon
        size="xs"
        className={cn(
          "flex-shrink-0 opacity-0 transition-opacity",
          isSelected && "text-[#80018a] opacity-100"
        )}
      />
    </button>
  )
}
