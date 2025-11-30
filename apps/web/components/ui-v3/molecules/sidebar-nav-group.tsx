"use client"

import { cn } from "@/lib/utils"

import { NavLink } from "../atoms/nav-link"

interface NavItem {
  href: string
  icon: React.ReactNode
  label: string
  badge?: number
}

interface SidebarNavGroupProps {
  title?: string
  items: NavItem[]
  collapsed?: boolean
  className?: string
}

export function SidebarNavGroup({ title, items, collapsed, className }: SidebarNavGroupProps) {
  return (
    <div className={cn("space-y-1", className)}>
      {title && !collapsed && (
        <h3 className="mb-2 px-3 text-xs font-semibold tracking-wider text-gray-400 uppercase">
          {title}
        </h3>
      )}
      {items.map((item) => (
        <NavLink
          key={item.href}
          href={item.href}
          icon={item.icon}
          label={item.label}
          badge={item.badge}
          collapsed={collapsed}
        />
      ))}
    </div>
  )
}
