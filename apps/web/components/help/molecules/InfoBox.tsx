"use client"

import { ReactNode } from "react"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { List, ListItem } from "@/components/ui-v3/atoms/list"
import { cn } from "@/lib/utils"

type InfoBoxVariant = "default" | "success" | "info"
type InfoBoxIcon = "check" | "info" | "list"

interface InfoBoxProps {
  readonly title: string
  readonly items: string[]
  readonly icon?: InfoBoxIcon
  readonly variant?: InfoBoxVariant
  readonly className?: string
}

const variantStyles: Record<
  InfoBoxVariant,
  { container: string; icon: string; title: string; item: string }
> = {
  default: {
    container: "bg-gray-50 border-gray-200",
    icon: "text-gray-600",
    title: "text-gray-900",
    item: "text-gray-700",
  },
  success: {
    container: "bg-green-50 border-green-200",
    icon: "text-green-600",
    title: "text-green-900",
    item: "text-green-800",
  },
  info: {
    container: "bg-blue-50 border-blue-200",
    icon: "text-blue-600",
    title: "text-blue-900",
    item: "text-blue-800",
  },
}

const icons: Record<InfoBoxIcon, ReactNode> = {
  check: (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  ),
  info: (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  list: (
    <svg
      aria-hidden="true"
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 6h16M4 10h16M4 14h16M4 18h16"
      />
    </svg>
  ),
}

const itemIcons: Record<InfoBoxIcon, ReactNode> = {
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
  info: (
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
  list: (
    <svg
      aria-hidden="true"
      className="h-4 w-4 flex-shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <circle cx="12" cy="12" r="3" strokeWidth={2} />
    </svg>
  ),
}

export function InfoBox({
  title,
  items,
  icon = "info",
  variant = "default",
  className,
}: InfoBoxProps) {
  const styles = variantStyles[variant]

  return (
    <div className={cn("not-prose rounded-sm border p-5", styles.container, className)}>
      <div className="mb-3 flex items-center gap-2">
        <span className={styles.icon}>{icons[icon]}</span>
        <Heading level={4} size="sm" className={styles.title}>
          {title}
        </Heading>
      </div>
      <List spacing="sm">
        {items.map((item, index) => (
          <ListItem
            key={index}
            className={cn("text-sm", styles.item)}
            marker={<span className={styles.icon}>{itemIcons[icon]}</span>}
          >
            {item}
          </ListItem>
        ))}
      </List>
    </div>
  )
}
