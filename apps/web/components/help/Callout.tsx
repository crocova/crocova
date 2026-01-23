"use client"

import { ReactNode } from "react"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { cn } from "@/lib/utils"

type CalloutVariant = "tip" | "note" | "warning" | "important"

interface CalloutProps {
  readonly variant: CalloutVariant
  readonly title?: string
  readonly children: ReactNode
  readonly className?: string
}

const variantStyles: Record<
  CalloutVariant,
  { container: string; icon: ReactNode; defaultTitle: string }
> = {
  tip: {
    container: "bg-green-50 border-green-200 text-green-900",
    defaultTitle: "Tip",
    icon: (
      <svg
        aria-hidden="true"
        className="h-5 w-5 text-green-600"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
        />
      </svg>
    ),
  },
  note: {
    container: "bg-blue-50 border-blue-200 text-blue-900",
    defaultTitle: "Note",
    icon: (
      <svg
        aria-hidden="true"
        className="h-5 w-5 text-blue-600"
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
  },
  warning: {
    container: "bg-amber-50 border-amber-200 text-amber-900",
    defaultTitle: "Warning",
    icon: (
      <svg
        aria-hidden="true"
        className="h-5 w-5 text-amber-600"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
        />
      </svg>
    ),
  },
  important: {
    container: "bg-[#80018a]/10 border-[#80018a]/30 text-[#80018a]",
    defaultTitle: "Important",
    icon: (
      <svg
        aria-hidden="true"
        className="h-5 w-5 text-[#80018a]"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
        />
      </svg>
    ),
  },
}

export function Callout({ variant, title, children, className }: CalloutProps) {
  const styles = variantStyles[variant]

  return (
    <div className={cn("not-prose my-6 rounded-sm border p-4", styles.container, className)}>
      <div className="flex gap-3">
        <div className="flex-shrink-0">{styles.icon}</div>
        <div className="flex-1">
          <Heading level={4} size="sm" className="mb-1">
            {title || styles.defaultTitle}
          </Heading>
          <div className="text-sm">{children}</div>
        </div>
      </div>
    </div>
  )
}
