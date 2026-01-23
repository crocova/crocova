"use client"

import { ReactNode } from "react"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { CardContainer } from "@/components/ui-v3/molecules/card-container"
import { cn } from "@/lib/utils"

interface StepCardProps {
  readonly stepNumber: number
  readonly title: string
  readonly description?: string
  readonly children?: ReactNode
  readonly className?: string
}

export function StepCard({ stepNumber, title, description, children, className }: StepCardProps) {
  return (
    <CardContainer padding="md" shadow="sm" border className={cn("", className)}>
      {/* Step number badge */}
      <div className="mb-4 flex items-start gap-4">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-sm bg-[#80018a] text-lg font-bold text-white">
          {stepNumber}
        </div>
        <div className="flex-1">
          <Heading level={3} size="md" className="text-gray-900">
            {title}
          </Heading>
          {description && <p className="mt-1 text-gray-600">{description}</p>}
        </div>
      </div>

      {/* Content */}
      {children && <div className="ml-14 text-gray-600">{children}</div>}
    </CardContainer>
  )
}
