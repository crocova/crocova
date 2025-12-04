"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

import { useAuth } from "@/contexts/auth"
import { useOrganization } from "@/contexts/organization"
import { useSidebarSections } from "@/hooks/use-sidebar-sections"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import {
  AdminIcon,
  BriefcaseIcon,
  CollapseIcon,
  DashboardIcon,
  InvitationsIcon,
  JourneyIcon,
  MailIcon,
  MembersIcon,
  OrganizationIcon,
  SettingsIcon,
  TeamsIcon,
  UsersIcon,
} from "../atoms/icons"
import { Aside, Nav } from "../atoms/semantic"
import { BrandIdentity } from "../molecules/brand-identity"
import { SidebarNavSection } from "../molecules/sidebar-nav-section"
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

  // Section expansion state
  const { isExpanded, toggleSection } = useSidebarSections(["people", "settings", "platform"])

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

  // Build people section items
  const peopleItems = [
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

  // Build settings section items
  const settingsItems = [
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

  // Build platform section items (only for SUPERADMIN)
  const platformItems =
    user?.role === "SUPERADMIN"
      ? [{ href: `/${locale}/admin`, icon: <AdminIcon size="sm" />, label: t("navigation.admin") }]
      : []

  return (
    <Aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex flex-col",
        // Premium gradient background
        "bg-gradient-to-b from-gray-50/80 to-white",
        "border-r border-gray-200/80",
        // Smooth transition
        "transition-all duration-300 ease-out",
        collapsed ? "w-[88px]" : "w-72",
        className
      )}
    >
      {/* Premium Header with gradient */}
      <div
        className={cn(
          "flex h-16 items-center justify-between px-4",
          "border-b border-gray-200/60",
          "bg-gradient-to-r from-white to-gray-50/50"
        )}
      >
        {!collapsed ? (
          <BrandIdentity size="sm" href={`/${locale}/dashboard`} />
        ) : (
          <div className="mx-auto">
            <BrandIdentity size="sm" href={`/${locale}/dashboard`} className="[&>span]:hidden" />
          </div>
        )}
        {!collapsed && (
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleCollapsed}
            className={cn(
              "h-8 w-8 rounded-sm p-0",
              "text-gray-400 hover:bg-gray-100 hover:text-gray-600",
              "transition-all duration-200"
            )}
            title={t("navigation.collapseSidebar")}
          >
            <CollapseIcon size="sm" collapsed={collapsed} />
          </Button>
        )}
      </div>

      {/* Organization Switcher */}
      <div className="border-b border-gray-200/60 px-3 py-4">
        <OrganizationSwitcher collapsed={collapsed} />
      </div>

      {/* Navigation */}
      <Nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {/* Dashboard - Single item, direct link */}
        <SidebarNavSection
          id="dashboard"
          icon={<DashboardIcon size="sm" />}
          label={t("navigation.overview")}
          href={`/${locale}/dashboard`}
          sidebarCollapsed={collapsed}
        />

        {/* Journeys - Single item, direct link */}
        <SidebarNavSection
          id="journeys"
          icon={<JourneyIcon size="sm" />}
          label={t("navigation.journeys")}
          href={`/${locale}/dashboard/journeys`}
          sidebarCollapsed={collapsed}
        />

        {/* Job Postings - Single item, direct link */}
        <SidebarNavSection
          id="job-postings"
          icon={<BriefcaseIcon size="sm" />}
          label={t("navigation.jobPostings")}
          href={`/${locale}/dashboard/job-postings`}
          sidebarCollapsed={collapsed}
        />

        {/* Email Templates - Single item, direct link */}
        <SidebarNavSection
          id="email-templates"
          icon={<MailIcon size="sm" />}
          label={t("navigation.emailTemplates")}
          href={`/${locale}/dashboard/email-templates`}
          sidebarCollapsed={collapsed}
        />

        {/* People - Collapsible section */}
        <SidebarNavSection
          id="people"
          icon={<UsersIcon size="sm" />}
          label={t("navigation.people")}
          items={peopleItems}
          sidebarCollapsed={collapsed}
          isExpanded={isExpanded("people")}
          onToggle={() => toggleSection("people")}
        />

        {/* Settings - Collapsible section */}
        <SidebarNavSection
          id="settings"
          icon={<SettingsIcon size="sm" />}
          label={t("navigation.settingsSection")}
          items={settingsItems}
          sidebarCollapsed={collapsed}
          isExpanded={isExpanded("settings")}
          onToggle={() => toggleSection("settings")}
        />

        {/* Platform - Collapsible section (SUPERADMIN only) */}
        {platformItems.length > 0 && (
          <SidebarNavSection
            id="platform"
            icon={<AdminIcon size="sm" />}
            label={t("navigation.platform")}
            items={platformItems}
            sidebarCollapsed={collapsed}
            isExpanded={isExpanded("platform")}
            onToggle={() => toggleSection("platform")}
          />
        )}
      </Nav>

      {/* User Section */}
      <div className="border-t border-gray-200/60 px-3 py-4">
        <SidebarUserSection collapsed={collapsed} />
      </div>

      {/* Floating expand/collapse button on border */}
      <Button
        variant="ghost"
        size="sm"
        onClick={toggleCollapsed}
        className={cn(
          "absolute top-20 -right-3",
          "flex h-6 w-6 items-center justify-center rounded-full p-0",
          "bg-white/90 backdrop-blur-sm",
          "border border-gray-200/80",
          "shadow-lg shadow-gray-200/50",
          "text-gray-400 hover:bg-white hover:text-gray-600 hover:shadow-xl",
          "transition-all duration-200"
        )}
        title={collapsed ? t("navigation.expandSidebar") : t("navigation.collapseSidebar")}
      >
        <CollapseIcon size="xs" collapsed={collapsed} />
      </Button>
    </Aside>
  )
}

// Export collapsed width for layout calculations
export const SIDEBAR_WIDTH = 288 // w-72
export const SIDEBAR_COLLAPSED_WIDTH = 88 // w-[88px]
