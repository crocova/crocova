"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import { GuardedLink } from "../atoms/guarded-link"
import { ChevronIcon } from "../atoms/icons"

interface DropdownItem {
  href: string
  icon: ReactNode
  label: string
  badge?: number
}

interface TopNavDropdownProps {
  readonly label: string
  readonly icon: ReactNode
  readonly items: DropdownItem[]
  readonly align?: "left" | "right"
  readonly minWidth?: string
}

export function TopNavDropdown({
  label,
  icon,
  items,
  align = "left",
  minWidth = "200px",
}: TopNavDropdownProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/")
  const isSectionActive = items.some((item) => isActive(item.href))

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isOpen])

  // Close on route change
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  return (
    <div ref={menuRef} className="relative">
      <Button
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "relative flex items-center gap-1.5 px-3 py-1.5 text-[13px] transition-all duration-200",
          "hover:bg-white/5",
          isSectionActive
            ? "font-semibold text-white"
            : "font-medium text-white/80 hover:text-white",
          isOpen && "bg-white/10"
        )}
      >
        <span className={cn(isSectionActive ? "text-white" : "text-white/80")}>{icon}</span>
        <span>{label}</span>
        <ChevronIcon
          size="xs"
          direction={isOpen ? "up" : "down"}
          className={cn(isSectionActive ? "text-white/80" : "text-white/60")}
        />
        {isSectionActive && (
          <span className="absolute right-2 bottom-0 left-2 h-0.5 rounded-full bg-white" />
        )}
      </Button>

      {isOpen && (
        <div
          className={cn(
            "absolute top-full mt-1",
            align === "left" ? "left-0" : "right-0",
            "rounded-sm bg-white",
            "border border-gray-200",
            "shadow-xl",
            "animate-in fade-in-0 slide-in-from-top-2 duration-150"
          )}
          style={{ minWidth }}
        >
          <div className="p-1.5">
            {items.map((item) => (
              <GuardedLink
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-all duration-150",
                  isActive(item.href)
                    ? "bg-purple-50 text-purple-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <span
                  className={cn(
                    "shrink-0",
                    isActive(item.href) ? "text-purple-500" : "text-gray-400"
                  )}
                >
                  {item.icon}
                </span>
                <span className="flex-1">{item.label}</span>
                {item.badge !== undefined && (
                  <Badge variant="info" size="sm" className="bg-purple-100 text-purple-700">
                    {item.badge}
                  </Badge>
                )}
              </GuardedLink>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
