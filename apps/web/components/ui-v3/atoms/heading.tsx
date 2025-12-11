import * as React from "react"

import { cn } from "@/lib/utils"

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6
type HeadingAs = "h1" | "h2" | "h3" | "h4" | "h5" | "h6"

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Semantic heading level (1-6) - determines the HTML element */
  readonly level?: HeadingLevel
  /** Override rendered element (for visual hierarchy vs semantic) */
  readonly as?: HeadingAs
  /** Visual size variant (defaults to matching level) */
  readonly size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl"
}

const sizeStyles = {
  xs: "text-sm font-semibold",
  sm: "text-base font-semibold",
  md: "text-lg font-semibold",
  lg: "text-xl font-bold",
  xl: "text-2xl font-bold",
  "2xl": "text-3xl font-bold",
  "3xl": "text-4xl font-bold tracking-tight",
}

const levelToSize: Record<HeadingLevel, keyof typeof sizeStyles> = {
  1: "3xl",
  2: "2xl",
  3: "xl",
  4: "lg",
  5: "md",
  6: "sm",
}

const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ className, level = 2, as, size, children, ...props }, ref) => {
    const Tag = as || (`h${level}` as HeadingAs)
    const resolvedSize = size || levelToSize[level]

    return (
      <Tag
        ref={ref}
        className={cn("font-primary text-gray-900", sizeStyles[resolvedSize], className)}
        {...props}
      >
        {children}
      </Tag>
    )
  }
)
Heading.displayName = "Heading"

export { Heading }
