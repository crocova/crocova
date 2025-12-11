interface SuccessIconProps {
  readonly size?: "sm" | "md" | "lg"
  readonly className?: string
}

export function SuccessIcon({ size = "md", className = "" }: SuccessIconProps) {
  const sizeMap = {
    sm: { container: "h-16 w-16", icon: "h-8 w-8" },
    md: { container: "h-24 w-24", icon: "h-12 w-12" },
    lg: { container: "h-32 w-32", icon: "h-16 w-16" },
  }

  const { container, icon } = sizeMap[size]

  return (
    <div
      className={`mx-auto flex items-center justify-center rounded-full bg-green-100 ${container} ${className}`}
    >
      <svg
        className={`text-green-600 ${icon}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
      </svg>
    </div>
  )
}
