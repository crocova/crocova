"use client"

import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

import { GuardedLink } from "../atoms/guarded-link"

interface SidebarNavItemProps {
  readonly icon: React.ReactNode
  readonly label: string
  readonly href: string
  readonly collapsed?: boolean
  readonly exactMatch?: boolean
  readonly badge?: number
  readonly className?: string
}

export function SidebarNavItem({
  icon,
  label,
  href,
  collapsed = false,
  exactMatch = false,
  badge,
  className,
}: SidebarNavItemProps) {
  const pathname = usePathname()

  // Check if this item is active
  const isActive = exactMatch
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`)

  // Collapsed mode - icon only with white button style
  if (collapsed) {
    return (
      <GuardedLink
        href={href}
        title={label}
        className={cn(
          "group relative flex h-12 w-full items-center justify-center rounded-lg",
          "transition-all duration-200",
          isActive
            ? [
                "bg-white text-[#8a0194] shadow-lg",
                // Triangle pointer on right
                "after:absolute after:top-1/2 after:-right-[10px] after:-translate-y-1/2",
                "after:border-y-[6px] after:border-y-transparent",
                "after:border-l-[6px] after:border-l-white",
              ]
            : "bg-white/90 text-[#8a0194] hover:bg-white hover:shadow-md",
          className
        )}
      >
        <span className={cn("transition-transform duration-200", isActive && "scale-110")}>
          {icon}
        </span>

        {/* Badge */}
        {badge !== undefined && badge > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-medium text-white">
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </GuardedLink>
    )
  }

  // Expanded mode - icon + label with white/transparent styling
  return (
    <GuardedLink
      href={href}
      className={cn(
        "group relative flex h-11 w-full items-center gap-3 rounded-lg px-3",
        "transition-all duration-200",
        isActive
          ? "bg-white font-medium text-[#8a0194] shadow-md"
          : "text-white/80 hover:bg-white/15 hover:text-white",
        className
      )}
    >
      {/* Active indicator */}
      {isActive && (
        <span className="absolute top-1/2 left-0 h-6 w-1 -translate-y-1/2 rounded-r-full bg-[#8a0194]" />
      )}

      {/* Icon */}
      <span
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center transition-colors duration-200",
          isActive ? "text-[#8a0194]" : "text-white/70 group-hover:text-white"
        )}
      >
        {icon}
      </span>

      {/* Label */}
      <span className="flex-1 truncate text-sm">{label}</span>

      {/* Badge */}
      {badge !== undefined && badge > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-medium text-white">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </GuardedLink>
  )
}
