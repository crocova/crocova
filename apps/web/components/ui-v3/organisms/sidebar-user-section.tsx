"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useParams, usePathname } from "next/navigation"

import { useAuth } from "@/contexts/auth"
import { useNotificationContext } from "@/contexts/notification"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Avatar } from "../atoms/avatar"
import { Badge } from "../atoms/badge"
import { Button } from "../atoms/button"
import {
  AdminIcon,
  ChevronUpIcon,
  InvitationsIcon,
  LogoutIcon,
  MembersIcon,
  OrganizationIcon,
  TeamsIcon,
  UsersIcon,
} from "../atoms/icons"

interface SidebarUserSectionProps {
  readonly collapsed?: boolean
  readonly className?: string
}

interface MenuItem {
  href: string
  icon: React.ReactNode
  label: string
  badge?: number
}

export function SidebarUserSection({ collapsed, className }: SidebarUserSectionProps) {
  const t = useTranslations()
  const params = useParams()
  const pathname = usePathname()
  const locale = (params?.locale as string) || "en"
  const { user, logout } = useAuth()
  const { showNotification } = useNotificationContext()
  const { currentOrganization, canManageMembers } = useOrganization()

  const [isOpen, setIsOpen] = useState(false)
  const [pendingInvitations, setPendingInvitations] = useState(0)
  const menuRef = useRef<HTMLDivElement>(null)

  // Fetch pending invitations count
  useEffect(() => {
    const fetchPendingInvitations = async () => {
      if (!currentOrganization || !canManageMembers) return

      try {
        const invitations = await apiClient.getOrganizationInvitations(currentOrganization.id)
        const pending = invitations.filter((inv) => inv.status === "PENDING").length
        setPendingInvitations(pending)
      } catch (error) {
        console.error("Failed to fetch invitations:", error)
        showNotification("error", t("notifications.fetchFailed"))
      }
    }

    fetchPendingInvitations()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- showNotification and t should not trigger refetch
  }, [currentOrganization, canManageMembers])

  // Close menu on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isOpen])

  // Close menu on route change
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  if (!user) return null

  // Build menu sections
  const peopleItems: MenuItem[] = [
    {
      href: `/${locale}/dashboard/teams`,
      icon: <TeamsIcon size="sm" />,
      label: t("navigation.teams"),
    },
    ...(canManageMembers
      ? [
          {
            href: `/${locale}/dashboard/members`,
            icon: <MembersIcon size="sm" />,
            label: t("navigation.members"),
          },
          {
            href: `/${locale}/dashboard/invitations`,
            icon: <InvitationsIcon size="sm" />,
            label: t("navigation.invitations"),
            badge: pendingInvitations > 0 ? pendingInvitations : undefined,
          },
        ]
      : []),
  ]

  const settingsItems: MenuItem[] = [
    {
      href: `/${locale}/dashboard/settings`,
      icon: <OrganizationIcon size="sm" />,
      label: t("navigation.organization"),
    },
    {
      href: `/${locale}/dashboard/account`,
      icon: <UsersIcon size="sm" />,
      label: t("navigation.account"),
    },
  ]

  const adminItems: MenuItem[] =
    user?.role === "SUPERADMIN"
      ? [{ href: `/${locale}/admin`, icon: <AdminIcon size="sm" />, label: t("navigation.admin") }]
      : []

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/")

  const renderMenuItem = (item: MenuItem) => (
    <Link
      key={item.href}
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150",
        isActive(item.href)
          ? "bg-purple-50 text-purple-700"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      )}
    >
      <span className={cn("shrink-0", isActive(item.href) ? "text-purple-500" : "text-gray-400")}>
        {item.icon}
      </span>
      <span className="flex-1">{item.label}</span>
      {item.badge !== undefined && (
        <Badge variant="info" size="sm" className="bg-purple-100 text-purple-700">
          {item.badge}
        </Badge>
      )}
    </Link>
  )

  return (
    <div ref={menuRef} className={cn("relative", className)}>
      {/* Trigger Button */}
      <Button
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex h-auto w-full items-center gap-3 rounded-lg p-2 transition-all duration-200",
          "hover:bg-gray-50/80",
          isOpen && "bg-gray-50",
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
          <>
            <div className="flex-1 overflow-hidden text-left">
              <p className="truncate text-sm font-medium text-gray-900">{user.name || "User"}</p>
              <p className="truncate text-xs text-gray-500">{user.email}</p>
            </div>
            <ChevronUpIcon
              size="sm"
              className={cn(
                "shrink-0 text-gray-400 transition-transform duration-200",
                isOpen ? "rotate-0" : "rotate-180"
              )}
            />
          </>
        )}
      </Button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={cn(
            "absolute z-50",
            collapsed ? "bottom-0 left-full ml-2" : "bottom-full left-0 mb-2 w-full",
            "min-w-[280px]",
            "rounded-xl bg-white",
            "border border-gray-200/80",
            "shadow-xl shadow-gray-200/50",
            "animate-in fade-in-0 slide-in-from-bottom-2 duration-200"
          )}
        >
          {/* People Section */}
          {peopleItems.length > 0 && (
            <div className="border-b border-gray-100 p-2">{peopleItems.map(renderMenuItem)}</div>
          )}

          {/* Settings Section */}
          <div className="border-b border-gray-100 p-2">
            {settingsItems.map(renderMenuItem)}
            {adminItems.map(renderMenuItem)}
          </div>

          {/* Sign Out */}
          <div className="p-2">
            <Button
              variant="ghost"
              onClick={logout}
              className={cn(
                "flex h-auto w-full items-center justify-start gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150",
                "text-gray-600 hover:bg-red-50 hover:text-red-700"
              )}
            >
              <LogoutIcon size="sm" className="shrink-0 text-gray-400" />
              <span>{t("common.signOut")}</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
