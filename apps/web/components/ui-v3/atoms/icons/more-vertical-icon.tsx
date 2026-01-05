import { cn } from "@/lib/utils"

interface MoreVerticalIconProps {
  readonly size?: "xs" | "sm" | "md" | "lg"
  readonly className?: string
}

const sizeClasses = {
  xs: "h-3 w-3",
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
}

export function MoreVerticalIcon({ size = "md", className }: MoreVerticalIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(sizeClasses[size], className)}
    >
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="19" r="1" />
    </svg>
  )
}

export { MoreVerticalIcon as MoreIcon, MoreVerticalIcon as DotsVerticalIcon }
