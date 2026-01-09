import * as React from "react"

import { cn } from "@/lib/utils"

import { Heading } from "../atoms/heading"

export interface PageHeaderProps {
  readonly title: string
  readonly subtitle?: string
  readonly actions?: React.ReactNode
  readonly className?: string
}

export function PageHeader({ title, subtitle, actions, className }: PageHeaderProps) {
  return (
    <div className={cn("mb-6 flex items-center justify-between", className)}>
      <div>
        <Heading level={1} size="xl">
          {title}
        </Heading>
        {subtitle && <p className="mt-0.5 text-sm text-gray-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}
