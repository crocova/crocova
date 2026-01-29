"use client"

import { ReactNode } from "react"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { cn } from "@/lib/utils"

interface ArticleHeaderProps {
  readonly icon: ReactNode
  readonly title: string
  readonly description: string
  readonly readingTime?: string
  readonly className?: string
}

export function ArticleHeader({
  icon,
  title,
  description,
  readingTime,
  className,
}: ArticleHeaderProps) {
  return (
    <div className={cn("not-prose mb-8", className)}>
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-sm bg-[#80018a] text-white shadow-sm">
        {icon}
      </div>
      <Heading level={1} size="3xl" className="mb-2">
        {title}
      </Heading>
      <p className="text-lg text-gray-600">{description}</p>
      {readingTime && (
        <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
          <span>{readingTime}</span>
        </div>
      )}
    </div>
  )
}
