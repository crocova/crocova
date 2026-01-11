"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Button } from "../atoms/button"
import {
  BriefcaseIcon,
  CalendarIcon,
  ChevronIcon,
  DashboardIcon,
  InterviewersIcon,
  JourneyIcon,
  MailIcon,
} from "../atoms/icons"
import { Aside, Nav } from "../atoms/semantic"
import { BrandIdentity } from "../molecules/brand-identity"
import { SidebarNavItem } from "../molecules/sidebar-nav-item"
import { SidebarNavSection } from "../molecules/sidebar-nav-section"
import { SidebarUserSection } from "./sidebar-user-section"

interface SidebarProps {
  readonly className?: string
}

const STORAGE_KEY = "sidebar-collapsed"

export function Sidebar({ className }: SidebarProps) {
  const t = useTranslations()
  const params = useParams()
  const locale = (params?.locale as string) || "en"

  // Collapsible state with localStorage persistence
  const [collapsed, setCollapsed] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    jobs: true,
  })

  // Load collapsed state from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored !== null) {
      setCollapsed(stored === "true")
    }
    setMounted(true)
  }, [])

  // Save collapsed state to localStorage
  const toggleCollapsed = () => {
    const newState = !collapsed
    setCollapsed(newState)
    localStorage.setItem(STORAGE_KEY, String(newState))
  }

  // Toggle section expansion
  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }))
  }

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <Aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[240px] flex-col",
          "bg-[#8a0194]",
          className
        )}
      />
    )
  }

  return (
    <Aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex flex-col",
        "bg-[#8a0194]",
        "transition-all duration-300 ease-in-out",
        collapsed ? "w-[72px]" : "w-[240px]",
        className
      )}
    >
      {/* Header - Logo & Toggle */}
      <div
        className={cn(
          "flex shrink-0 items-center",
          collapsed ? "justify-center px-3 py-5" : "justify-between px-4 py-5"
        )}
      >
        <BrandIdentity
          size="sidebar"
          theme="dark"
          href={`/${locale}/dashboard`}
          className={cn(collapsed && "[&>span]:hidden")}
        />
        {!collapsed && (
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleCollapsed}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            aria-label={t("navigation.collapseSidebar")}
          >
            <ChevronIcon size="sm" direction="left" />
          </Button>
        )}
      </div>

      {/* Navigation - Flat list, no sections */}
      <Nav className="flex flex-1 flex-col overflow-y-auto py-4">
        <div className={cn("space-y-1", collapsed ? "px-2" : "px-3")}>
          <SidebarNavItem
            icon={<DashboardIcon size="sm" />}
            label={t("navigation.overview")}
            href={`/${locale}/dashboard`}
            collapsed={collapsed}
            exactMatch
          />

          <SidebarNavItem
            icon={<JourneyIcon size="sm" />}
            label={t("navigation.journeys")}
            href={`/${locale}/dashboard/journeys`}
            collapsed={collapsed}
          />

          <SidebarNavSection
            id="jobs"
            icon={<BriefcaseIcon size="sm" />}
            label={t("navigation.jobs")}
            sidebarCollapsed={collapsed}
            isExpanded={expandedSections.jobs}
            onToggle={() => toggleSection("jobs")}
            items={[
              {
                href: `/${locale}/dashboard/job-postings`,
                label: t("navigation.jobDescriptions"),
              },
              {
                href: `/${locale}/dashboard/career-page`,
                label: t("navigation.careerPage"),
              },
            ]}
          />

          <SidebarNavItem
            icon={<MailIcon size="sm" />}
            label={t("navigation.emailTemplates")}
            href={`/${locale}/dashboard/email-templates`}
            collapsed={collapsed}
          />

          <SidebarNavItem
            icon={<InterviewersIcon size="sm" />}
            label={t("navigation.interviewers")}
            href={`/${locale}/dashboard/interviewers`}
            collapsed={collapsed}
          />

          <SidebarNavItem
            icon={<CalendarIcon size="sm" />}
            label={t("navigation.interviews")}
            href={`/${locale}/dashboard/interviews`}
            collapsed={collapsed}
          />
        </div>
      </Nav>

      {/* Footer - User Section & Expand Button */}
      <div className="shrink-0">
        {/* Expand button when collapsed */}
        {collapsed && (
          <div className="flex justify-center py-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleCollapsed}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              aria-label={t("navigation.expandSidebar")}
            >
              <ChevronIcon size="sm" direction="right" />
            </Button>
          </div>
        )}

        {/* User section */}
        <div className={cn(collapsed ? "px-2 py-3" : "px-3 py-4")}>
          <SidebarUserSection collapsed={collapsed} />
        </div>
      </div>
    </Aside>
  )
}

// Sidebar widths
export const SIDEBAR_WIDTH = 240
export const SIDEBAR_COLLAPSED_WIDTH = 72
