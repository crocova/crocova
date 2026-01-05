interface CardContainerProps {
  readonly children: React.ReactNode
  readonly padding?: "none" | "sm" | "md" | "lg"
  readonly shadow?: "none" | "sm" | "md" | "lg" | "xl"
  readonly border?: boolean
  readonly className?: string
  readonly onClick?: () => void
}

export function CardContainer({
  children,
  padding = "lg",
  shadow = "xl",
  border = true,
  className = "",
  onClick,
}: CardContainerProps) {
  const paddingClass = {
    none: "",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  }[padding]

  const shadowClass = {
    none: "",
    sm: "shadow-sm",
    md: "shadow-md",
    lg: "shadow-lg",
    xl: "shadow-xl",
  }[shadow]

  const borderClass = border ? "border border-gray-200" : ""

  return (
    <div
      className={`rounded-sm bg-white ${paddingClass} ${shadowClass} ${borderClass} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
