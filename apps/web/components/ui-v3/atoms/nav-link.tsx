"use client"

import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

import { GuardedLink } from "./guarded-link"

interface NavLinkProps {
  readonly href: string
  readonly icon?: React.ReactNode
  readonly label: string
  readonly badge?: number
  readonly collapsed?: boolean
  readonly indented?: boolean
  readonly compact?: boolean
  readonly exactMatch?: boolean
  readonly className?: string
}

export function NavLink({
  href,
  icon,
  label,
  badge,
  collapsed,
  indented,
  compact,
  exactMatch,
  className,
}: NavLinkProps) {
  const pathname = usePathname()
  const isActive = exactMatch
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`)

  return (
    <GuardedLink
      href={href}
      className={cn(
        "group relative flex items-center gap-3 rounded-sm text-sm font-medium",
        "transition-colors duration-200",
        compact ? "px-2 py-1.5" : "px-3 py-2.5",
        isActive
          ? [
              "bg-purple-50/80 text-[#a800b7]",
              // Left accent bar
              "before:absolute before:top-1/2 before:left-0 before:-translate-y-1/2",
              "before:h-5 before:w-1 before:rounded-full before:bg-[#a800b7]",
            ]
          : ["text-gray-600", "hover:bg-gray-50 hover:text-gray-900"],
        indented && "ml-1",
        className
      )}
    >
      {icon && (
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-sm transition-colors duration-200",
            compact ? "h-6 w-6" : "h-8 w-8",
            isActive
              ? "bg-purple-100 text-[#a800b7]"
              : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
          )}
        >
          {icon}
        </span>
      )}
      {!collapsed && (
        <>
          <span className="flex-1 truncate">{label}</span>
          {badge !== undefined && badge > 0 && (
            <span
              className={cn(
                "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold",
                "bg-purple-100 text-[#a800b7]"
              )}
            >
              {badge > 99 ? "99+" : badge}
            </span>
          )}
        </>
      )}
    </GuardedLink>
  )
}
