import { cn } from "@/lib/utils"

interface UserIconProps {
  readonly size?: "xs" | "sm" | "md" | "lg"
  readonly className?: string
}

const sizeMap = {
  xs: "h-4 w-4",
  sm: "h-5 w-5",
  md: "h-6 w-6",
  lg: "h-8 w-8",
}

export function UserIcon({ size = "md", className }: UserIconProps) {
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
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  )
}

// Alias for semantic usage
export { UserIcon as PersonIcon }
