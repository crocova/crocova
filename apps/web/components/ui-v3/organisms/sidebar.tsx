"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

import { useAuth } from "@/contexts/auth"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import {
  AdminIcon,
  CollapseIcon,
  DashboardIcon,
  InvitationsIcon,
  JourneyIcon,
  MembersIcon,
  SettingsIcon,
  TeamsIcon,
  UsersIcon,
} from "../atoms/icons"
import { Aside, Nav } from "../atoms/semantic"
import { BrandIdentity } from "../molecules/brand-identity"
import { SidebarNavGroup } from "../molecules/sidebar-nav-group"
import { OrganizationSwitcher } from "./organization-switcher"
import { SidebarUserSection } from "./sidebar-user-section"

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const t = useTranslations()
  const params = useParams()
  const locale = (params?.locale as string) || "en"
  const { currentOrganization, canManageMembers } = useOrganization()
  const { user } = useAuth()

  const [collapsed, setCollapsed] = useState(false)
  const [pendingInvitations, setPendingInvitations] = useState(0)

  // Persist collapsed state
  useEffect(() => {
    const saved = localStorage.getItem("sidebar-collapsed")
    if (saved) setCollapsed(JSON.parse(saved))
  }, [])

  // Fetch pending invitations count
  useEffect(() => {
    const fetchPendingInvitations = async () => {
      if (!currentOrganization) return

      try {
        const invitations = await apiClient.getOrganizationInvitations(currentOrganization.id)
        const pending = invitations.filter((inv) => inv.status === "PENDING").length
        setPendingInvitations(pending)
      } catch (error) {
        console.error("Failed to fetch invitations:", error)
      }
    }

    fetchPendingInvitations()
  }, [currentOrganization])

  const toggleCollapsed = () => {
    const newState = !collapsed
    setCollapsed(newState)
    localStorage.setItem("sidebar-collapsed", JSON.stringify(newState))
    // Dispatch storage event for other components to sync
    window.dispatchEvent(new Event("storage"))
  }

  const mainItems = [
    {
      href: `/${locale}/dashboard`,
      icon: <DashboardIcon size="sm" />,
      label: t("navigation.overview"),
    },
    {
      href: `/${locale}/dashboard/journeys`,
      icon: <JourneyIcon size="sm" />,
      label: t("navigation.journeys"),
    },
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
        ]
      : []),
    ...(canManageMembers
      ? [
          {
            href: `/${locale}/dashboard/invitations`,
            icon: <InvitationsIcon size="sm" />,
            label: t("navigation.invitations"),
            badge: pendingInvitations > 0 ? pendingInvitations : undefined,
          },
        ]
      : []),
  ]

  const settingsItems = [
    {
      href: `/${locale}/dashboard/settings`,
      icon: <SettingsIcon size="sm" />,
      label: t("navigation.settings"),
    },
    {
      href: `/${locale}/dashboard/account`,
      icon: <UsersIcon size="sm" />,
      label: t("navigation.account"),
    },
  ]

  const platformItems =
    user?.role === "SUPERADMIN"
      ? [{ href: `/${locale}/admin`, icon: <AdminIcon size="sm" />, label: t("navigation.admin") }]
      : []

  return (
    <Aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-gray-200 bg-white transition-all duration-300",
        collapsed ? "w-[72px]" : "w-64",
        className
      )}
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4">
        {!collapsed ? (
          <BrandIdentity size="sm" href={`/${locale}/dashboard`} />
        ) : (
          <div className="mx-auto">
            <BrandIdentity size="sm" href={`/${locale}/dashboard`} className="[&>span]:hidden" />
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleCollapsed}
          className={cn(
            "p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600",
            collapsed && "hidden"
          )}
          title={collapsed ? t("navigation.expandSidebar") : t("navigation.collapseSidebar")}
        >
          <CollapseIcon collapsed={collapsed} />
        </Button>
      </div>

      {/* Organization Switcher */}
      <div className="border-b border-gray-200 py-4">
        <OrganizationSwitcher collapsed={collapsed} />
      </div>

      {/* Navigation */}
      <Nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <SidebarNavGroup title={t("navigation.main")} items={mainItems} collapsed={collapsed} />
        <SidebarNavGroup
          title={t("navigation.organization")}
          items={settingsItems}
          collapsed={collapsed}
        />
        {platformItems.length > 0 && (
          <SidebarNavGroup
            title={t("navigation.platform")}
            items={platformItems}
            collapsed={collapsed}
          />
        )}
      </Nav>

      {/* User Section */}
      <div className="pb-4">
        <SidebarUserSection collapsed={collapsed} />
      </div>

      {/* Expand button when collapsed */}
      {collapsed && (
        <Button
          variant="outline"
          size="sm"
          onClick={toggleCollapsed}
          className="absolute top-20 -right-3 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white p-0 text-gray-400 shadow-sm hover:bg-gray-50 hover:text-gray-600"
          title={t("navigation.expandSidebar")}
        >
          <CollapseIcon collapsed={true} size="xs" />
        </Button>
      )}
    </Aside>
  )
}

// Export collapsed width for layout calculations
export const SIDEBAR_WIDTH = 256 // w-64
export const SIDEBAR_COLLAPSED_WIDTH = 72 // w-[72px]
