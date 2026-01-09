import { cn } from "@/lib/utils"

export interface SpinnerProps {
  readonly size?: "xs" | "sm" | "md" | "lg"
  readonly className?: string
}

const sizeMap = {
  xs: "h-3 w-3",
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
}

export function Spinner({ size = "md", className }: SpinnerProps) {
  return (
    <div
      className={cn(
        "animate-spin rounded-full border-2 border-gray-300 border-t-purple-600",
        sizeMap[size],
        className
      )}
      role="status"
      // eslint-disable-next-line crocova/no-hardcoded-text -- Atom component without translation context; aria-label is standard accessibility text
      aria-label="Loading"
    />
  )
}
