"use client"

import { usePathname, useRouter } from "next/navigation"

import { useNavigationGuard } from "@/contexts/navigation-guard"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import { GuardedLink } from "../atoms/guarded-link"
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

// Style constants for active/inactive states
const COLLAPSED_ICON_ACTIVE = [
  "relative h-12 w-12 bg-white text-[#8a0194] shadow-lg [&>svg]:scale-125",
  "after:content-['']",
  "after:absolute after:top-1/2 after:-translate-y-1/2",
  "after:-right-[15px]",
  "after:h-0 after:w-0",
  "after:border-y-8 after:border-y-transparent",
  "after:border-l-8 after:border-l-white",
]

const COLLAPSED_ICON_INACTIVE =
  "h-10 w-10 bg-white/90 text-[#8a0194] group-hover:bg-white group-hover:shadow-sm"

const COLLAPSED_LABEL_ACTIVE = "text-[11px] font-semibold text-white"
const COLLAPSED_LABEL_INACTIVE = "text-white/70 group-hover:text-white"

const EXPANDED_BUTTON_ACTIVE = [
  "text-[#a800b7]",
  "before:content-[''] before:absolute before:top-1/2 before:left-0 before:-translate-y-1/2",
  "before:h-5 before:w-1 before:rounded-full before:bg-[#a800b7]",
]

const EXPANDED_BUTTON_INACTIVE = "text-gray-600 hover:bg-gray-50 hover:text-gray-900"

const EXPANDED_ICON_ACTIVE = "bg-purple-100 text-[#a800b7]"
const EXPANDED_ICON_INACTIVE = "bg-gray-100 text-gray-500 group-hover:bg-gray-200"

// Style helper functions
function getCollapsedIconStyles(isActive: boolean): string | string[] {
  return isActive ? COLLAPSED_ICON_ACTIVE : COLLAPSED_ICON_INACTIVE
}

function getCollapsedLabelStyles(isActive: boolean): string {
  return isActive ? COLLAPSED_LABEL_ACTIVE : COLLAPSED_LABEL_INACTIVE
}

function getExpandedButtonStyles(isActive: boolean): string | string[] {
  return isActive ? EXPANDED_BUTTON_ACTIVE : EXPANDED_BUTTON_INACTIVE
}

function getExpandedIconStyles(isActive: boolean): string {
  return isActive ? EXPANDED_ICON_ACTIVE : EXPANDED_ICON_INACTIVE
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
  const { requestNavigation } = useNavigationGuard()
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
        <GuardedLink
          href={href}
          className={cn(
            "group relative flex h-auto w-full flex-col items-center justify-center gap-1.5 py-3 transition-all duration-300 ease-out",
            className
          )}
        >
          <span
            className={cn(
              "flex items-center justify-center rounded-sm transition-all duration-300 ease-out",
              getCollapsedIconStyles(isSectionActive)
            )}
          >
            {icon}
          </span>
          <span
            className={cn(
              "text-center text-[10px] leading-tight font-medium transition-all duration-300 ease-out",
              getCollapsedLabelStyles(isSectionActive)
            )}
          >
            {label}
          </span>
        </GuardedLink>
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
              "group relative flex h-auto w-full flex-col items-center justify-center gap-1.5 py-3 transition-all duration-300 ease-out",
              // Triangle arrow pointing right when active
              isSectionActive && [
                "after:absolute after:top-1/2 after:right-0 after:-translate-y-1/2",
                "after:border-8 after:border-transparent after:border-l-white",
              ]
            )}
          >
            <span
              className={cn(
                "flex items-center justify-center rounded-sm transition-all duration-300 ease-out",
                isSectionActive
                  ? "h-12 w-12 bg-white text-[#8a0194] shadow-lg"
                  : COLLAPSED_ICON_INACTIVE
              )}
            >
              {icon}
            </span>
            <span
              className={cn(
                "text-center text-[10px] leading-tight font-medium transition-all duration-300 ease-out",
                getCollapsedLabelStyles(isSectionActive)
              )}
            >
              {label}
            </span>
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
            const allowed = requestNavigation(items[0].href)
            if (allowed) {
              router.push(items[0].href)
            }
          }
        }}
        className={cn(
          "group relative flex h-auto w-full items-center justify-start gap-3 rounded-sm px-3 py-2.5 text-sm font-medium",
          "transition-colors duration-200",
          getExpandedButtonStyles(isSectionActive)
        )}
        aria-expanded={isExpanded}
        aria-controls={`section-${id}-content`}
      >
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-sm transition-colors duration-200",
            getExpandedIconStyles(isSectionActive)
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
