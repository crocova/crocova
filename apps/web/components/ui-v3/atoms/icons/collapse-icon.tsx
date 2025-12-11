import { cn } from "@/lib/utils"

interface CollapseIconProps {
  readonly size?: "xs" | "sm" | "md" | "lg"
  readonly collapsed?: boolean
  readonly className?: string
}

const sizeMap = {
  xs: "h-4 w-4",
  sm: "h-5 w-5",
  md: "h-6 w-6",
  lg: "h-8 w-8",
}

export function CollapseIcon({ size = "sm", collapsed = false, className }: CollapseIconProps) {
  return (
    <svg
      className={cn(sizeMap[size], "transition-transform", collapsed && "rotate-180", className)}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
      />
    </svg>
  )
}
