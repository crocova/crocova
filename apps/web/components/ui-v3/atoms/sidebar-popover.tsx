"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

interface PopoverNavItem {
  href: string
  icon?: React.ReactNode
  label: string
  badge?: number
}

interface SidebarPopoverProps {
  readonly trigger: React.ReactNode
  readonly title: string
  readonly href?: string
  readonly items: PopoverNavItem[]
  readonly className?: string
}

export function SidebarPopover({ trigger, title, href, items, className }: SidebarPopoverProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [triggerRect, setTriggerRect] = useState<DOMRect | null>(null)
  const [isMounted, setIsMounted] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  // Handle client-side mounting for portal
  useEffect(() => {
    setIsMounted(true)
  }, [])

  const updateTriggerRect = () => {
    if (containerRef.current) {
      setTriggerRect(containerRef.current.getBoundingClientRect())
    }
  }

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    updateTriggerRect()
    timeoutRef.current = setTimeout(() => {
      setIsOpen(true)
    }, 100)
  }

  const handleMouseLeave = (e: React.MouseEvent) => {
    // Check if we're moving to the popover
    const relatedTarget = e.relatedTarget as Node | null
    if (popoverRef.current?.contains(relatedTarget)) {
      return
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false)
    }, 150)
  }

  const handlePopoverMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
  }

  const handlePopoverMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false)
    }, 150)
  }

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const isItemActive = (itemHref: string) => {
    return pathname === itemHref || pathname.startsWith(`${itemHref}/`)
  }

  const isSectionActive = href ? isItemActive(href) : items.some((item) => isItemActive(item.href))

  const popoverContent = (
    <div
      ref={popoverRef}
      style={{
        position: "fixed",
        left: triggerRect ? triggerRect.right + 12 : 0,
        top: triggerRect ? triggerRect.top : 0,
      }}
      className={cn(
        // Glassmorphism effect
        "z-[100] min-w-52 rounded-sm",
        "bg-white/95 backdrop-blur-xl",
        "border border-gray-200/60",
        "shadow-xl shadow-gray-200/50",
        // Animation
        "animate-in fade-in slide-in-from-left-2 duration-200"
      )}
      onMouseEnter={handlePopoverMouseEnter}
      onMouseLeave={handlePopoverMouseLeave}
    >
      {/* Section Title / Direct Link */}
      {href ? (
        <Link
          href={href}
          className={cn(
            "group flex items-center gap-3 rounded-t-sm px-4 py-3 text-sm font-semibold transition-all duration-200",
            isSectionActive ? "bg-purple-50/80 text-[#a800b7]" : "text-gray-900 hover:bg-gray-50"
          )}
        >
          <span
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-sm transition-all",
              isSectionActive
                ? "bg-purple-100 text-[#a800b7]"
                : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
            )}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </span>
          {title}
        </Link>
      ) : (
        <div className="px-4 py-3 text-xs font-bold tracking-wider text-gray-400 uppercase">
          {title}
        </div>
      )}

      {/* Navigation Items */}
      {items.length > 0 && (
        <div className="border-t border-gray-100 p-2">
          {items.map((item) => {
            const isActive = isItemActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium",
                  "transition-colors duration-200",
                  isActive
                    ? [
                        "bg-purple-50/80 text-[#a800b7]",
                        "before:absolute before:top-1/2 before:left-0 before:-translate-y-1/2",
                        "before:h-4 before:w-1 before:rounded-full before:bg-[#a800b7]",
                      ]
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                {item.icon && (
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-sm transition-all",
                      isActive
                        ? "bg-purple-100 text-[#a800b7]"
                        : "bg-gray-100 text-gray-500 group-hover:bg-gray-200"
                    )}
                  >
                    {item.icon}
                  </span>
                )}
                <span className="flex-1">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={cn(
                      "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold",
                      "bg-purple-100 text-[#a800b7]"
                    )}
                  >
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )

  return (
    <div
      ref={containerRef}
      className={cn("relative", className)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {trigger}

      {isOpen && isMounted && triggerRect && createPortal(popoverContent, document.body)}
    </div>
  )
}
