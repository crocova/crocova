"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

import { ChevronIcon } from "../atoms/icons"

interface CollapsibleSectionProps {
  readonly id: string
  readonly title: string
  readonly description?: string
  readonly children: React.ReactNode
  readonly defaultExpanded?: boolean
  readonly className?: string
}

export function CollapsibleSection({
  id,
  title,
  description,
  children,
  defaultExpanded = true,
  className,
}: CollapsibleSectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)

  return (
    <div className={className}>
      {/* Clickable Header */}
      {/* eslint-disable-next-line crocova/no-html-in-compositions -- Custom toggle button with full-width layout */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2 focus-visible:outline-none"
        aria-expanded={isExpanded}
        aria-controls={`section-${id}-content`}
      >
        <div>
          {/* eslint-disable-next-line crocova/no-html-in-compositions -- Custom heading with inline styling */}
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
        </div>
        <ChevronIcon
          size="sm"
          direction={isExpanded ? "up" : "down"}
          className="ml-4 shrink-0 text-gray-400 transition-transform duration-300"
        />
      </button>

      {/* Collapsible Content */}
      <div
        id={`section-${id}-content`}
        className={cn(
          "overflow-hidden transition-all duration-300 ease-out",
          isExpanded ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="px-6 pb-6">{children}</div>
      </div>
    </div>
  )
}
