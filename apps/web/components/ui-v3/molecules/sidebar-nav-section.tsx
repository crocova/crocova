"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { ChevronIcon } from "../atoms/icons"
import { NavLink } from "../atoms/nav-link"
import { SidebarPopover } from "../atoms/sidebar-popover"

interface NavItem {
  href: string
  icon?: React.ReactNode
  label: string
  badge?: number
}

interface SidebarNavSectionProps {
  readonly id: string
  readonly icon: React.ReactNode
  readonly label: string
  readonly href?: string
  readonly items?: NavItem[]
  readonly sidebarCollapsed?: boolean
  readonly isExpanded?: boolean
  readonly onToggle?: () => void
  readonly className?: string
  readonly exactMatch?: boolean
}

export function SidebarNavSection({
  id,
  icon,
  label,
  href,
  items = [],
  sidebarCollapsed,
  isExpanded = true,
  onToggle,
  className,
  exactMatch = false,
}: SidebarNavSectionProps) {
  const pathname = usePathname()
  const router = useRouter()
  const hasChildren = items.length > 0

  // Check if section or any of its children is active
  // Use prefix matching to handle nested routes (e.g., /job-postings/[id])
  // Use exactMatch for routes like Overview that shouldn't match nested paths
  const isDirectActive = href
    ? exactMatch
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`)
    : false
  const isChildActive = items.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  )
  const isSectionActive = isDirectActive || isChildActive

  // Single item section (no children) - just a direct link
  if (!hasChildren && href) {
    if (sidebarCollapsed) {
      return (
        <Link
          href={href}
          className={cn(
            "flex h-auto w-full flex-col items-center justify-center gap-1.5 rounded-sm py-3 transition-colors duration-200",
            isSectionActive
              ? "bg-purple-50/80 text-[#a800b7]"
              : "text-gray-500 hover:bg-gray-50 hover:text-gray-700",
            className
          )}
        >
          <span
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-sm transition-colors duration-200",
              isSectionActive ? "bg-purple-100 text-[#a800b7]" : "bg-gray-100 text-gray-500"
            )}
          >
            {icon}
          </span>
          <span className="text-center text-[10px] leading-tight font-medium">{label}</span>
        </Link>
      )
    }

    return <NavLink href={href} icon={icon} label={label} className={className} />
  }

  // Section with children
  if (sidebarCollapsed) {
    return (
      <SidebarPopover
        trigger={
          <Button
            variant="ghost"
            className={cn(
              "flex h-auto w-full flex-col items-center justify-center gap-1.5 rounded-sm py-3 transition-colors duration-200",
              isSectionActive
                ? "bg-purple-50/80 text-[#a800b7]"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
            )}
          >
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-sm transition-colors duration-200",
                isSectionActive ? "bg-purple-100 text-[#a800b7]" : "bg-gray-100 text-gray-500"
              )}
            >
              {icon}
            </span>
            <span className="text-center text-[10px] leading-tight font-medium">{label}</span>
          </Button>
        }
        title={label}
        href={href}
        items={items}
        className={className}
      />
    )
  }

  // Expanded sidebar with collapsible section
  return (
    <div className={cn("space-y-1", className)}>
      {/* Section Header with Chevron */}
      <Button
        variant="ghost"
        onClick={() => {
          onToggle?.()
          // Navigate to first item when clicking section header
          if (items.length > 0) {
            router.push(items[0].href)
          }
        }}
        className={cn(
          "group relative flex h-auto w-full items-center justify-start gap-3 rounded-sm px-3 py-2.5 text-sm font-medium",
          "transition-colors duration-200",
          isSectionActive
            ? [
                "text-[#a800b7]",
                "before:absolute before:top-1/2 before:left-0 before:-translate-y-1/2",
                "before:h-5 before:w-1 before:rounded-full before:bg-[#a800b7]",
              ]
            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
        )}
        aria-expanded={isExpanded}
        aria-controls={`section-${id}-content`}
      >
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-sm transition-colors duration-200",
            isSectionActive
              ? "bg-purple-100 text-[#a800b7]"
              : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
          )}
        >
          {icon}
        </span>
        <span className="flex-1 text-left">{label}</span>
        <ChevronIcon
          size="xs"
          direction={isExpanded ? "up" : "down"}
          className={cn(
            "text-gray-400 transition-transform duration-300",
            isExpanded && "rotate-180"
          )}
        />
      </Button>

      {/* Collapsible Children */}
      <div
        id={`section-${id}-content`}
        className={cn(
          "overflow-hidden transition-all duration-300 ease-out",
          isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="ml-[22px] space-y-0.5 border-l-2 border-gray-100 pt-1 pl-4">
          {items.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              badge={item.badge}
              indented
            />
          ))}
        </div>
      </div>
    </div>
  )
}
