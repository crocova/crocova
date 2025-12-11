import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"

export interface EmptyStateProps {
  readonly icon: React.ReactNode
  readonly title: string
  readonly description?: string
  readonly action?: {
    label: string
    onClick: () => void
  }
  readonly className?: string
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex min-h-[40vh] items-center justify-center", className)}>
      <div className="text-center">
        {/* Icon container */}
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 text-[#a800b7]">
          {icon}
        </div>

        {/* Title */}
        <Heading level={2} size="lg" className="mb-2">
          {title}
        </Heading>

        {/* Description */}
        {description && <p className="mb-4 text-gray-600">{description}</p>}

        {/* Action button */}
        {action && <Button onClick={action.onClick}>{action.label}</Button>}
      </div>
    </div>
  )
}
