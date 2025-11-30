"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

import { useAuth } from "@/contexts/auth"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"
import { cn } from "@/lib/utils"

import { BrandIdentity } from "../molecules/brand-identity"
import { OrganizationSwitcher } from "../molecules/organization-switcher"
import { SidebarNavGroup } from "../molecules/sidebar-nav-group"
import { SidebarUserSection } from "../molecules/sidebar-user-section"

// Icons
const DashboardIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
    />
  </svg>
)

const TeamsIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
    />
  </svg>
)

const MembersIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
    />
  </svg>
)

const InvitationsIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
    />
  </svg>
)

const SettingsIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
)

const AdminIcon = () => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
    />
  </svg>
)

const CollapseIcon = ({ collapsed }: { collapsed: boolean }) => (
  <svg
    className={cn("h-5 w-5 transition-transform", collapsed && "rotate-180")}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
    />
  </svg>
)

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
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
    { href: `/${locale}/dashboard`, icon: <DashboardIcon />, label: "Overview" },
    { href: `/${locale}/dashboard/teams`, icon: <TeamsIcon />, label: "Teams" },
    ...(canManageMembers
      ? [{ href: `/${locale}/dashboard/members`, icon: <MembersIcon />, label: "Members" }]
      : []),
    ...(canManageMembers
      ? [
          {
            href: `/${locale}/dashboard/invitations`,
            icon: <InvitationsIcon />,
            label: "Invitations",
            badge: pendingInvitations > 0 ? pendingInvitations : undefined,
          },
        ]
      : []),
  ]

  const settingsItems = [
    { href: `/${locale}/dashboard/settings`, icon: <SettingsIcon />, label: "Settings" },
  ]

  const platformItems =
    user?.role === "SUPERADMIN"
      ? [{ href: `/${locale}/admin`, icon: <AdminIcon />, label: "Admin" }]
      : []

  return (
    <aside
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
        <button
          onClick={toggleCollapsed}
          className={cn(
            "rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600",
            collapsed && "hidden"
          )}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <CollapseIcon collapsed={collapsed} />
        </button>
      </div>

      {/* Organization Switcher */}
      <div className="border-b border-gray-200 py-4">
        <OrganizationSwitcher collapsed={collapsed} />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <SidebarNavGroup title="Main" items={mainItems} collapsed={collapsed} />
        <SidebarNavGroup title="Organization" items={settingsItems} collapsed={collapsed} />
        {platformItems.length > 0 && (
          <SidebarNavGroup title="Platform" items={platformItems} collapsed={collapsed} />
        )}
      </nav>

      {/* User Section */}
      <div className="pb-4">
        <SidebarUserSection collapsed={collapsed} />
      </div>

      {/* Expand button when collapsed */}
      {collapsed && (
        <button
          onClick={toggleCollapsed}
          className="absolute top-20 -right-3 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-600"
          title="Expand sidebar"
        >
          <svg className="h-3 w-3 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
            />
          </svg>
        </button>
      )}
    </aside>
  )
}

// Export collapsed width for layout calculations
export const SIDEBAR_WIDTH = 256 // w-64
export const SIDEBAR_COLLAPSED_WIDTH = 72 // w-[72px]
