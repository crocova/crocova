interface CardContainerProps {
  children: React.ReactNode
  padding?: "none" | "sm" | "md" | "lg"
  shadow?: "none" | "sm" | "md" | "lg" | "xl"
  border?: boolean
  className?: string
}

export function CardContainer({
  children,
  padding = "lg",
  shadow = "xl",
  border = true,
  className = "",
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
    >
      {children}
    </div>
  )
}
