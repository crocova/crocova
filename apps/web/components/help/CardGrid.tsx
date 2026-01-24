"use client"

import { ReactNode } from "react"

import { cn } from "@/lib/utils"

interface CardGridProps {
  readonly children: ReactNode
  readonly columns?: 2 | 3 | 4
  readonly className?: string
}

const columnClasses = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
}

export function CardGrid({ children, columns = 2, className }: CardGridProps) {
  return (
    <div className={cn("not-prose my-6 grid gap-4", columnClasses[columns], className)}>
      {children}
    </div>
  )
}
