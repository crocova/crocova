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
  ChevronUpIcon,
  InvitationsIcon,
  LogoutIcon,
  MembersIcon,
  OrganizationIcon,
  SuperadminIcon,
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

  const superadminItems: MenuItem[] =
    user?.role === "SUPERADMIN"
      ? [
          {
            href: `/${locale}/superadmin`,
            icon: <SuperadminIcon size="sm" />,
            label: t("navigation.superadmin"),
          },
        ]
      : []

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/")

  const renderMenuItem = (item: MenuItem) => (
    <Link
      key={item.href}
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-all duration-150",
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
          "group flex h-auto w-full flex-col items-center justify-center gap-2 rounded-sm p-3 transition-colors duration-150",
          "border border-white/20 hover:border-white/40 hover:bg-white/5",
          isOpen && "border-white/50 bg-white/10"
        )}
      >
        <Avatar
          src={user.image}
          alt={user.name || user.email}
          fallback={user.name?.[0] || user.email[0]}
          size="sm"
          className="shrink-0 ring-2 ring-white/50 transition-all group-hover:ring-white"
        />
        <ChevronUpIcon
          size="xs"
          className={cn(
            "text-white/50 transition-all duration-150 group-hover:text-white",
            isOpen ? "rotate-0" : "rotate-180"
          )}
        />
      </Button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={cn(
            "absolute z-50",
            collapsed ? "bottom-0 left-full ml-2" : "bottom-full left-0 mb-2 w-full",
            "min-w-[280px]",
            "rounded-sm bg-white",
            "border border-gray-200",
            "shadow-xl",
            "animate-in fade-in-0 slide-in-from-bottom-2 duration-150"
          )}
        >
          {/* People Section */}
          {peopleItems.length > 0 && (
            <div className="border-b border-gray-100 p-1.5">{peopleItems.map(renderMenuItem)}</div>
          )}

          {/* Settings Section */}
          <div className="border-b border-gray-100 p-1.5">
            {settingsItems.map(renderMenuItem)}
            {superadminItems.map(renderMenuItem)}
          </div>

          {/* Sign Out */}
          <div className="p-1.5">
            <Button
              variant="ghost"
              onClick={logout}
              className={cn(
                "flex h-auto w-full items-center justify-start gap-3 rounded-sm px-3 py-2.5 text-sm transition-all duration-150",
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
