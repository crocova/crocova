"use client"

import { cn } from "@/lib/utils"

interface SectionWrapperProps {
  readonly title: string
  readonly description?: string
  readonly children: React.ReactNode
  readonly className?: string
}

export function SectionWrapper({ title, description, children, className }: SectionWrapperProps) {
  return (
    <div className={cn("rounded-sm border border-gray-200 bg-white p-6", className)}>
      <div className="mb-6">
        {/* eslint-disable-next-line crocova/no-html-in-compositions -- Custom section title styling */}
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {description && <p className="mt-1 text-sm text-gray-600">{description}</p>}
      </div>
      {children}
    </div>
  )
}
