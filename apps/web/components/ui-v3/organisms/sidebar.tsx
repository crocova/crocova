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
        "fixed inset-y-0 left-0 z-50 flex w-[92px] flex-col",
        "bg-[#8a0194]",
        className
      )}
    >
      {/* Logo - centered */}
      <div className="flex shrink-0 items-center justify-center py-6">
        <BrandIdentity
          size="sidebar"
          theme="dark"
          href={`/${locale}/dashboard`}
          className="[&>span]:hidden"
        />
      </div>

      {/* Navigation - vertically centered */}
      <Nav className="flex flex-1 flex-col items-center justify-center">
        <div className="space-y-2 px-3">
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
        </div>
      </Nav>

      {/* User Section */}
      <div className="shrink-0 px-3 py-6">
        <SidebarUserSection collapsed={collapsed} />
      </div>
    </Aside>
  )
}

// Sidebar width (always collapsed)
export const SIDEBAR_WIDTH = 92
export const SIDEBAR_COLLAPSED_WIDTH = 92
