"use client"

import { ReactNode } from "react"

import { sectionIcons } from "@/components/help/navigation-config"
import { cn } from "@/lib/utils"

import { SearchableArticle } from "./utils/buildSearchIndex"

interface SearchResultItemProps {
  readonly article: SearchableArticle
  readonly isSelected: boolean
  readonly onClick: () => void
  readonly onMouseEnter: () => void
}

export function SearchResultItem({
  article,
  isSelected,
  onClick,
  onMouseEnter,
}: SearchResultItemProps) {
  const icon = sectionIcons[article.sectionIcon] as ReactNode

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={cn(
        "flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors",
        isSelected ? "bg-[#80018a]/10" : "hover:bg-gray-50"
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center",
          isSelected ? "bg-[#80018a] text-white" : "bg-gray-100 text-gray-500"
        )}
      >
        {icon}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={cn("text-sm font-medium", isSelected ? "text-[#80018a]" : "text-gray-900")}
          >
            {article.title}
          </span>
        </div>
        {article.description && (
          <p className="mt-0.5 line-clamp-1 text-sm text-gray-500">{article.description}</p>
        )}
        <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
          {article.breadcrumb.map((item, index) => (
            <span key={item} className="flex items-center gap-1.5">
              {index > 0 && (
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              )}
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Enter indicator */}
      {isSelected && (
        <div className="flex-shrink-0 self-center">
          <kbd className="bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-500">Enter</kbd>
        </div>
      )}
    </button>
  )
}

// Compact version for popular/recent items
interface CompactResultItemProps {
  readonly article: SearchableArticle
  readonly onClick: () => void
  readonly isSelected?: boolean
  readonly onMouseEnter?: () => void
}

export function CompactResultItem({
  article,
  onClick,
  isSelected = false,
  onMouseEnter,
}: CompactResultItemProps) {
  const icon = sectionIcons[article.sectionIcon] as ReactNode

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
          isSelected ? "bg-[#80018a] text-white" : "bg-gray-100 text-gray-500"
        )}
      >
        <div className="scale-75">{icon}</div>
      </div>
      <span
        className={cn(
          "truncate text-sm",
          isSelected ? "font-medium text-[#80018a]" : "text-gray-700"
        )}
      >
        {article.title}
      </span>
    </button>
  )
}
