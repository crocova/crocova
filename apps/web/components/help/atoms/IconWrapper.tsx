"use client"

import { ReactNode } from "react"

import { cn } from "@/lib/utils"

type IconSize = "xs" | "sm" | "md" | "lg" | "xl"

interface IconWrapperProps {
  readonly children: ReactNode
  readonly size?: IconSize
  readonly className?: string
  readonly containerClassName?: string
  readonly withBackground?: boolean
}

const sizeClasses: Record<IconSize, string> = {
  xs: "h-4 w-4",
  sm: "h-5 w-5",
  md: "h-6 w-6",
  lg: "h-7 w-7",
  xl: "h-8 w-8",
}

const containerSizeClasses: Record<IconSize, string> = {
  xs: "h-8 w-8",
  sm: "h-10 w-10",
  md: "h-12 w-12",
  lg: "h-14 w-14",
  xl: "h-16 w-16",
}

export function IconWrapper({
  children,
  size = "md",
  className,
  containerClassName,
  withBackground = false,
}: IconWrapperProps) {
  const iconElement = (
    <span
      className={cn(
        "inline-flex flex-shrink-0 items-center justify-center",
        sizeClasses[size],
        className
      )}
    >
      {children}
    </span>
  )

  if (withBackground) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-sm bg-[#80018a]/10 text-[#80018a]",
          containerSizeClasses[size],
          containerClassName
        )}
      >
        {iconElement}
      </div>
    )
  }

  return iconElement
}
