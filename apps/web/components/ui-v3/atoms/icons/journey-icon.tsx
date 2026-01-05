import { cn } from "@/lib/utils"

interface JourneyIconProps {
  readonly size?: "xs" | "sm" | "md" | "lg"
  readonly className?: string
  readonly filled?: boolean
}

const sizeMap = {
  xs: "h-4 w-4",
  sm: "h-5 w-5",
  md: "h-6 w-6",
  lg: "h-8 w-8",
}

export function JourneyIcon({ size = "md", className, filled = false }: JourneyIconProps) {
  if (filled) {
    // Filled version: Route/path with solid nodes
    return (
      <svg
        className={cn(sizeMap[size], className)}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        {/* Path connecting the nodes */}
        <path
          d="M6 5.5h6a2.5 2.5 0 012.5 2.5v3a2.5 2.5 0 01-2.5 2.5H9.5a2.5 2.5 0 00-2.5 2.5v2.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        {/* Node 1 - Start */}
        <circle cx="6" cy="5.5" r="3" />
        {/* Node 2 - Middle */}
        <circle cx="18" cy="12" r="3" />
        {/* Node 3 - End */}
        <circle cx="6" cy="18.5" r="3" />
      </svg>
    )
  }

  // Outline version: Route/path with hollow nodes
  return (
    <svg
      className={cn(sizeMap[size], className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {/* Path connecting the nodes */}
      <path d="M6 7.5v0a4 4 0 014 4v1a4 4 0 01-4 4v0" strokeWidth={2} strokeLinecap="round" />
      <path d="M6 7.5h6a4 4 0 014 4v0" strokeWidth={2} strokeLinecap="round" />
      {/* Node 1 - Start */}
      <circle cx="6" cy="5" r="2.5" strokeWidth={2} />
      {/* Node 2 - Middle */}
      <circle cx="18" cy="12" r="2.5" strokeWidth={2} />
      {/* Node 3 - End */}
      <circle cx="6" cy="19" r="2.5" strokeWidth={2} />
    </svg>
  )
}
