import { cn } from "@/lib/utils"

interface ChevronIconProps {
  readonly size?: "xs" | "sm" | "md" | "lg"
  readonly direction?: "up" | "down" | "left" | "right"
  readonly className?: string
}

const sizeMap = {
  xs: "h-4 w-4",
  sm: "h-5 w-5",
  md: "h-6 w-6",
  lg: "h-8 w-8",
}

const rotationMap = {
  up: "rotate-180",
  down: "",
  left: "rotate-90",
  right: "-rotate-90",
}

export function ChevronIcon({ size = "sm", direction = "down", className }: ChevronIconProps) {
  return (
    <svg
      className={cn(sizeMap[size], rotationMap[direction], className)}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  )
}

// Specific direction exports for convenience
export function ChevronDownIcon(props: Omit<ChevronIconProps, "direction">) {
  return <ChevronIcon {...props} direction="down" />
}

export function ChevronUpIcon(props: Omit<ChevronIconProps, "direction">) {
  return <ChevronIcon {...props} direction="up" />
}

export function ChevronLeftIcon(props: Omit<ChevronIconProps, "direction">) {
  return <ChevronIcon {...props} direction="left" />
}

export function ChevronRightIcon(props: Omit<ChevronIconProps, "direction">) {
  return <ChevronIcon {...props} direction="right" />
}
