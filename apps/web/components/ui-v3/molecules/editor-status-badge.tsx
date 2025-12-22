import { cn } from "@/lib/utils"

export interface StatusConfig {
  readonly label: string
  readonly bgClass: string
  readonly textClass: string
  readonly dotClass: string
}

export interface EditorStatusBadgeProps {
  readonly config: StatusConfig
  readonly className?: string
}

export function EditorStatusBadge({ config, className }: EditorStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium",
        config.bgClass,
        config.textClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.dotClass)} />
      {config.label}
    </span>
  )
}
