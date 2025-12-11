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
    <div className={cn("mb-8 flex items-center justify-between", className)}>
      <div>
        <Heading level={1} size="2xl">
          {title}
        </Heading>
        {subtitle && <p className="mt-1 text-gray-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  )
}
