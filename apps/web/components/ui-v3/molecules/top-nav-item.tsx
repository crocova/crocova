"use client"

import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

import { GuardedLink } from "../atoms/guarded-link"

interface TopNavItemProps {
  readonly icon: React.ReactNode
  readonly label: string
  readonly href: string
  readonly exactMatch?: boolean
  readonly className?: string
}

export function TopNavItem({ icon, label, href, exactMatch = false, className }: TopNavItemProps) {
  const pathname = usePathname()

  // Check if this item is active
  const isActive = exactMatch
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`)

  return (
    <GuardedLink
      href={href}
      className={cn(
        "relative flex items-center gap-1.5 px-3 py-1.5 text-[13px]",
        "transition-all duration-200",
        isActive
          ? "font-semibold text-white"
          : "font-medium text-white/80 hover:bg-white/5 hover:text-white",
        className
      )}
    >
      <span
        className={cn(
          "flex h-3.5 w-3.5 items-center justify-center transition-colors duration-200",
          isActive ? "text-white" : "text-white/80"
        )}
      >
        {icon}
      </span>
      <span>{label}</span>
      {isActive && (
        <span className="absolute right-2 bottom-0 left-2 h-0.5 rounded-full bg-white" />
      )}
    </GuardedLink>
  )
}
