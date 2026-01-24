"use client"

import { ReactNode } from "react"

import { cn } from "@/lib/utils"

type BadgeVariant = "default" | "success" | "info" | "warning" | "primary"
type BadgeSize = "sm" | "md"

interface BadgeProps {
  readonly children: ReactNode
  readonly variant?: BadgeVariant
  readonly size?: BadgeSize
  readonly className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-gray-100 text-gray-700 border-gray-200",
  success: "bg-green-50 text-green-700 border-green-200",
  info: "bg-blue-50 text-blue-700 border-blue-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  primary: "bg-[#80018a]/10 text-[#80018a] border-[#80018a]/20",
}

const sizeClasses: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
}

export function Badge({ children, variant = "default", size = "sm", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border font-medium",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
    >
      {children}
    </span>
  )
}
