"use client"

import { useAuth } from "@/contexts/auth"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Avatar } from "../atoms/avatar"
import { Button } from "../atoms/button"

interface SidebarUserSectionProps {
  collapsed?: boolean
  className?: string
}

export function SidebarUserSection({ collapsed, className }: SidebarUserSectionProps) {
  const t = useTranslations()
  const { user, logout } = useAuth()

  if (!user) return null

  return (
    <div className={className}>
      <div
        className={cn(
          "flex items-center gap-3 rounded-sm p-2 transition-all duration-200",
          "hover:bg-gray-50/80",
          collapsed && "justify-center"
        )}
      >
        <Avatar
          src={user.image}
          alt={user.name || user.email}
          fallback={user.name?.[0] || user.email[0]}
          size="sm"
          className="shrink-0"
        />

        {!collapsed && (
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-gray-900">{user.name || "User"}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="h-auto p-0 text-xs text-gray-500 transition-colors hover:bg-transparent hover:text-gray-700"
            >
              {t("common.signOut")}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
