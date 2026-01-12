"use client"

import { useEffect, useRef, useState } from "react"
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
import { GuardedLink } from "../atoms/guarded-link"
import {
  BarChartIcon,
  BriefcaseIcon,
  ChevronIcon,
  InterviewersIcon,
  InvitationsIcon,
  JourneyIcon,
  LogoutIcon,
  MailIcon,
  MembersIcon,
  OrganizationIcon,
  ShieldIcon,
  SuperadminIcon,
  TeamsIcon,
  UsersIcon,
} from "../atoms/icons"
import { Logo } from "../atoms/logo"
import { Header, Nav } from "../atoms/semantic"
import { TopNavItem } from "../molecules/top-nav-item"

// Height constant for layout calculations
export const TOP_NAV_HEIGHT = 48

interface MenuItem {
  href: string
  icon: React.ReactNode
  label: string
  badge?: number
}

export function TopNavigation() {
  const t = useTranslations()
  const params = useParams()
  const pathname = usePathname()
  const locale = (params?.locale as string) || "en"
  const { user, logout } = useAuth()
  const { showNotification } = useNotificationContext()
  const { currentOrganization, canManageMembers } = useOrganization()

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false)
  const [isJobsMenuOpen, setIsJobsMenuOpen] = useState(false)
  const [pendingInvitations, setPendingInvitations] = useState(0)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const adminMenuRef = useRef<HTMLDivElement>(null)
  const jobsMenuRef = useRef<HTMLDivElement>(null)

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentOrganization, canManageMembers])

  // Close menus on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false)
      }
      if (adminMenuRef.current && !adminMenuRef.current.contains(event.target as Node)) {
        setIsAdminMenuOpen(false)
      }
      if (jobsMenuRef.current && !jobsMenuRef.current.contains(event.target as Node)) {
        setIsJobsMenuOpen(false)
      }
    }

    if (isUserMenuOpen || isAdminMenuOpen || isJobsMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isUserMenuOpen, isAdminMenuOpen, isJobsMenuOpen])

  // Close menus on route change
  useEffect(() => {
    setIsUserMenuOpen(false)
    setIsAdminMenuOpen(false)
    setIsJobsMenuOpen(false)
  }, [pathname])

  // Build admin menu items (for org admins)
  const adminMenuItems: MenuItem[] = [
    {
      href: `/${locale}/dashboard/teams`,
      icon: <TeamsIcon size="sm" />,
      label: t("navigation.teams"),
    },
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
    {
      href: `/${locale}/dashboard/settings`,
      icon: <OrganizationIcon size="sm" />,
      label: t("navigation.organization"),
    },
  ]

  // Build user menu sections (simplified - only account settings)
  const userMenuItems: MenuItem[] = [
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
    <GuardedLink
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
    </GuardedLink>
  )

  return (
    <Header
      className={cn(
        "fixed top-0 right-0 left-0 z-50 h-12",
        "bg-gradient-to-r from-[#8a0194] to-[#7a0184]",
        "border-b border-white/10"
      )}
    >
      <div className="flex h-full items-center">
        {/* Logo - touches left, top, bottom edges */}
        <GuardedLink href={`/${locale}/dashboard`}>
          <div className="flex h-12 w-12 items-center justify-center bg-black/20">
            <Logo size="sm" />
          </div>
        </GuardedLink>

        {/* Nav Items + Right section */}
        <div className="flex flex-1 items-center justify-between px-4">
          <Nav className="flex items-center gap-0.5">
            <TopNavItem
              href={`/${locale}/dashboard/journeys`}
              icon={<JourneyIcon size="xs" filled />}
              label={t("navigation.journeys")}
            />
            {/* Jobs Dropdown */}
            <div ref={jobsMenuRef} className="relative">
              <Button
                variant="ghost"
                onClick={() => setIsJobsMenuOpen(!isJobsMenuOpen)}
                className={cn(
                  "flex items-center gap-1.5 rounded px-2.5 py-1 transition-all duration-200",
                  "hover:bg-white/10",
                  isJobsMenuOpen && "bg-white/15"
                )}
              >
                <BriefcaseIcon size="xs" className="text-white" filled />
                <span className="text-[13px] font-medium text-white">{t("navigation.jobs")}</span>
                <ChevronIcon
                  size="xs"
                  direction={isJobsMenuOpen ? "up" : "down"}
                  className="text-white/60"
                />
              </Button>

              {/* Jobs Dropdown Menu */}
              {isJobsMenuOpen && (
                <div
                  className={cn(
                    "absolute top-full left-0 mt-2",
                    "min-w-[200px]",
                    "rounded-lg bg-white",
                    "border border-gray-200",
                    "shadow-xl",
                    "animate-in fade-in-0 slide-in-from-top-2 duration-150"
                  )}
                >
                  <div className="p-2">
                    <GuardedLink
                      href={`/${locale}/dashboard/career-page`}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150",
                        isActive(`/${locale}/dashboard/career-page`)
                          ? "bg-purple-50 text-purple-700"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      )}
                    >
                      <span
                        className={cn(
                          "shrink-0",
                          isActive(`/${locale}/dashboard/career-page`)
                            ? "text-purple-500"
                            : "text-gray-400"
                        )}
                      >
                        <BriefcaseIcon size="sm" />
                      </span>
                      <span>{t("navigation.careerPage")}</span>
                    </GuardedLink>
                    <GuardedLink
                      href={`/${locale}/dashboard/job-postings`}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-150",
                        isActive(`/${locale}/dashboard/job-postings`)
                          ? "bg-purple-50 text-purple-700"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      )}
                    >
                      <span
                        className={cn(
                          "shrink-0",
                          isActive(`/${locale}/dashboard/job-postings`)
                            ? "text-purple-500"
                            : "text-gray-400"
                        )}
                      >
                        <BriefcaseIcon size="sm" />
                      </span>
                      <span>{t("navigation.jobPostings")}</span>
                    </GuardedLink>
                  </div>
                </div>
              )}
            </div>
            <TopNavItem
              href={`/${locale}/dashboard/email-templates`}
              icon={<MailIcon size="xs" filled />}
              label={t("navigation.emailTemplates")}
            />
            <TopNavItem
              href={`/${locale}/dashboard/interviewers`}
              icon={<InterviewersIcon size="xs" filled />}
              label={t("navigation.interviewers")}
            />
            <TopNavItem
              href={`/${locale}/dashboard/analytics`}
              icon={<BarChartIcon size="xs" filled />}
              label={t("navigation.analytics")}
            />
          </Nav>

          {/* Right: Admin Dropdown + User Dropdown */}
          <div className="flex items-center gap-1.5">
            {/* Admin Dropdown - Only for org admins */}
            {canManageMembers && (
              <div ref={adminMenuRef} className="relative">
                <Button
                  variant="ghost"
                  onClick={() => setIsAdminMenuOpen(!isAdminMenuOpen)}
                  className={cn(
                    "flex items-center gap-1.5 rounded px-2.5 py-1 transition-all duration-200",
                    "hover:bg-white/10",
                    isAdminMenuOpen && "bg-white/15"
                  )}
                >
                  <ShieldIcon size="xs" className="text-white" filled />
                  <span className="text-[13px] font-medium text-white">
                    {t("navigation.admin")}
                  </span>
                  <ChevronIcon
                    size="xs"
                    direction={isAdminMenuOpen ? "up" : "down"}
                    className="text-white/60"
                  />
                </Button>

                {/* Admin Dropdown Menu */}
                {isAdminMenuOpen && (
                  <div
                    className={cn(
                      "absolute top-full right-0 mt-2",
                      "min-w-[240px]",
                      "rounded-lg bg-white",
                      "border border-gray-200",
                      "shadow-xl",
                      "animate-in fade-in-0 slide-in-from-top-2 duration-150"
                    )}
                  >
                    <div className="p-2">{adminMenuItems.map(renderMenuItem)}</div>
                  </div>
                )}
              </div>
            )}

            {/* User Dropdown */}
            {user && (
              <div ref={userMenuRef} className="relative">
                <Button
                  variant="ghost"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className={cn(
                    "flex items-center gap-1.5 rounded px-2 py-1 transition-all duration-200",
                    "hover:bg-white/10",
                    isUserMenuOpen && "bg-white/15"
                  )}
                >
                  <Avatar
                    src={user.image}
                    alt={user.name || user.email}
                    fallback={user.name?.[0] || user.email[0]}
                    size="xs"
                    className="shrink-0 ring-1 ring-white/50"
                  />
                  <span className="max-w-[100px] truncate text-[13px] font-medium text-white">
                    {user.name || user.email}
                  </span>
                  <ChevronIcon
                    size="xs"
                    direction={isUserMenuOpen ? "up" : "down"}
                    className="text-white/60"
                  />
                </Button>

                {/* User Dropdown Menu */}
                {isUserMenuOpen && (
                  <div
                    className={cn(
                      "absolute top-full right-0 mt-2",
                      "min-w-[280px]",
                      "rounded-lg bg-white",
                      "border border-gray-200",
                      "shadow-xl",
                      "animate-in fade-in-0 slide-in-from-top-2 duration-150"
                    )}
                  >
                    {/* User Info Header */}
                    <div className="border-b border-gray-100 px-4 py-3">
                      <p className="text-sm font-medium text-gray-900">{user.name || user.email}</p>
                      {user.name && <p className="text-xs text-gray-500">{user.email}</p>}
                    </div>

                    {/* Account & Superadmin Section */}
                    <div className="border-b border-gray-100 p-2">
                      {userMenuItems.map(renderMenuItem)}
                      {superadminItems.map(renderMenuItem)}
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
            )}
          </div>
        </div>
      </div>
    </Header>
  )
}
