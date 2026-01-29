"use client"

import { ReactNode } from "react"

import { List, ListItem } from "@/components/ui-v3/atoms/list"
import { cn } from "@/lib/utils"

type CheckListVariant = "default" | "success" | "numbered"
type CheckListIcon = "check" | "arrow" | "dot"

interface CheckListItem {
  readonly text: string
  readonly icon?: CheckListIcon
}

interface CheckListProps {
  readonly items: (string | CheckListItem)[]
  readonly variant?: CheckListVariant
  readonly defaultIcon?: CheckListIcon
  readonly className?: string
}

const variantStyles: Record<CheckListVariant, { container: string; item: string; icon: string }> = {
  default: {
    container: "",
    item: "text-gray-700",
    icon: "text-gray-500",
  },
  success: {
    container: "",
    item: "text-gray-700",
    icon: "text-green-600",
  },
  numbered: {
    container: "",
    item: "text-gray-700",
    icon: "text-[#80018a]",
  },
}

const icons: Record<CheckListIcon, ReactNode> = {
  check: (
    <svg
      aria-hidden="true"
      className="h-4 w-4 flex-shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  arrow: (
    <svg
      aria-hidden="true"
      className="h-4 w-4 flex-shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  ),
  dot: (
    <svg
      aria-hidden="true"
      className="h-4 w-4 flex-shrink-0"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="4" />
    </svg>
  ),
}

export function CheckList({
  items,
  variant = "default",
  defaultIcon = "check",
  className,
}: CheckListProps) {
  const styles = variantStyles[variant]

  return (
    <List spacing="sm" className={cn("not-prose", styles.container, className)}>
      {items.map((item, index) => {
        const text = typeof item === "string" ? item : item.text
        const itemIcon = typeof item === "string" ? defaultIcon : item.icon || defaultIcon

        if (variant === "numbered") {
          return (
            <ListItem
              key={index}
              className={cn("text-sm", styles.item)}
              marker={
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full bg-[#80018a]/10 text-xs font-semibold",
                    styles.icon
                  )}
                >
                  {index + 1}
                </span>
              }
            >
              {text}
            </ListItem>
          )
        }

        return (
          <ListItem
            key={index}
            className={cn("text-sm", styles.item)}
            marker={<span className={styles.icon}>{icons[itemIcon]}</span>}
          >
            {text}
          </ListItem>
        )
      })}
    </List>
  )
}
