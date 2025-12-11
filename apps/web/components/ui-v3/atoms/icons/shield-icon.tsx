import { cn } from "@/lib/utils"

interface ShieldIconProps {
  readonly size?: "xs" | "sm" | "md" | "lg"
  readonly className?: string
}

const sizeMap = {
  xs: "h-4 w-4",
  sm: "h-5 w-5",
  md: "h-6 w-6",
  lg: "h-8 w-8",
}

export function ShieldIcon({ size = "sm", className }: ShieldIconProps) {
  return (
    <svg
      className={cn(sizeMap[size], className)}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
      />
    </svg>
  )
}

// Alias for semantic usage
export { ShieldIcon as AdminIcon }
