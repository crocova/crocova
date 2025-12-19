"use client"

import { useParams } from "next/navigation"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { BriefcaseIcon, DashboardIcon, JourneyIcon, MailIcon } from "../atoms/icons"
import { Aside, Nav } from "../atoms/semantic"
import { BrandIdentity } from "../molecules/brand-identity"
import { SidebarNavSection } from "../molecules/sidebar-nav-section"
import { SidebarUserSection } from "./sidebar-user-section"

interface SidebarProps {
  readonly className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const t = useTranslations()
  const params = useParams()
  const locale = (params?.locale as string) || "en"

  // Sidebar is always collapsed
  const collapsed = true

  return (
    <Aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-[88px] flex-col",
        // Premium gradient background
        "bg-gradient-to-b from-gray-50/80 to-white",
        "border-r border-gray-200/80",
        className
      )}
    >
      {/* Header with logo */}
      <div
        className={cn(
          "flex h-16 items-center justify-center px-4",
          "border-b border-gray-200/60",
          "bg-gradient-to-r from-white to-gray-50/50"
        )}
      >
        <BrandIdentity size="sm" href={`/${locale}/dashboard`} className="[&>span]:hidden" />
      </div>

      {/* Navigation - Core features only */}
      <Nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {/* Dashboard */}
        <SidebarNavSection
          id="dashboard"
          icon={<DashboardIcon size="sm" />}
          label={t("navigation.overview")}
          href={`/${locale}/dashboard`}
          sidebarCollapsed={collapsed}
          exactMatch
        />

        {/* Journeys */}
        <SidebarNavSection
          id="journeys"
          icon={<JourneyIcon size="sm" />}
          label={t("navigation.journeys")}
          href={`/${locale}/dashboard/journeys`}
          sidebarCollapsed={collapsed}
        />

        {/* Job Postings */}
        <SidebarNavSection
          id="job-postings"
          icon={<BriefcaseIcon size="sm" />}
          label={t("navigation.jobPostings")}
          href={`/${locale}/dashboard/job-postings`}
          sidebarCollapsed={collapsed}
        />

        {/* Email Templates */}
        <SidebarNavSection
          id="email-templates"
          icon={<MailIcon size="sm" />}
          label={t("navigation.emailTemplates")}
          href={`/${locale}/dashboard/email-templates`}
          sidebarCollapsed={collapsed}
        />
      </Nav>

      {/* User Section - Will be a dropdown menu */}
      <div className="border-t border-gray-200/60 px-3 py-4">
        <SidebarUserSection collapsed={collapsed} />
      </div>
    </Aside>
  )
}

// Sidebar width (always collapsed)
export const SIDEBAR_WIDTH = 88
export const SIDEBAR_COLLAPSED_WIDTH = 88
