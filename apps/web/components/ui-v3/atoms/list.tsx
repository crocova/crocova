import * as React from "react"

import { cn } from "@/lib/utils"

// =========== List ===========
export interface ListProps extends React.HTMLAttributes<HTMLUListElement | HTMLOListElement> {
  /** List type */
  readonly as?: "ul" | "ol"
  /** List style variant */
  readonly variant?: "none" | "disc" | "decimal"
  /** Spacing between items */
  readonly spacing?: "sm" | "md" | "lg"
}

const variantStyles = {
  none: "list-none",
  disc: "list-disc pl-5",
  decimal: "list-decimal pl-5",
}

const spacingStyles = {
  sm: "space-y-1",
  md: "space-y-2",
  lg: "space-y-4",
}

const List = React.forwardRef<HTMLUListElement | HTMLOListElement, ListProps>(
  ({ className, as: Tag = "ul", variant = "none", spacing = "md", ...props }, ref) => {
    return (
      <Tag
        ref={ref as React.LegacyRef<HTMLUListElement & HTMLOListElement>}
        className={cn(
          "font-secondary text-gray-700",
          variantStyles[variant],
          spacingStyles[spacing],
          className
        )}
        {...props}
      />
    )
  }
)
List.displayName = "List"

// =========== ListItem ===========
export interface ListItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  /** Custom marker/icon */
  readonly marker?: React.ReactNode
}

const ListItem = React.forwardRef<HTMLLIElement, ListItemProps>(
  ({ className, marker, children, ...props }, ref) => {
    if (marker) {
      return (
        <li ref={ref} className={cn("flex items-start gap-2", className)} {...props}>
          <span className="mt-0.5 flex-shrink-0">{marker}</span>
          <span>{children}</span>
        </li>
      )
    }

    return (
      <li ref={ref} className={cn(className)} {...props}>
        {children}
      </li>
    )
  }
)
ListItem.displayName = "ListItem"

export { List, ListItem }
