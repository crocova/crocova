"use client"

import { useEffect, useRef, useState } from "react"
import { useParams, usePathname } from "next/navigation"

import { UnifiedSearchInput } from "@/components/unified-search"
import { useAuth } from "@/contexts/auth"
import { useNotificationContext } from "@/contexts/notification"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import { Avatar } from "../atoms/avatar"
import { Button } from "../atoms/button"
import { GuardedLink } from "../atoms/guarded-link"
import {
  BarChartIcon,
  BellIcon,
  BriefcaseIcon,
  ChevronIcon,
  GlobeIcon,
  InterviewersIcon,
  InvitationsIcon,
  JourneyIcon,
  LayersIcon,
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
import { TopNavDropdown } from "../molecules/top-nav-dropdown"
import { TopNavItem } from "../molecules/top-nav-item"

// Height constant for layout calculations
export const TOP_NAV_HEIGHT = 48

export function TopNavigation() {
  const t = useTranslations()
  const params = useParams()
  const pathname = usePathname()
  const locale = (params?.locale as string) || "en"
  const { user, logout } = useAuth()
  const { showNotification } = useNotificationContext()
  const { currentOrganization, canManageMembers } = useOrganization()

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [pendingInvitations, setPendingInvitations] = useState(0)
  const userMenuRef = useRef<HTMLDivElement>(null)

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

  // Close user menu on click outside
  useEffect(() => {
    if (!isUserMenuOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isUserMenuOpen])

  // Close user menu on route change
  useEffect(() => {
    setIsUserMenuOpen(false)
  }, [pathname])

  // Jobs dropdown items
  const jobsItems = [
    {
      href: `/${locale}/dashboard/career-page`,
      icon: <GlobeIcon size="sm" />,
      label: t("navigation.careerPage"),
    },
    {
      href: `/${locale}/dashboard/job-postings`,
      icon: <BriefcaseIcon size="sm" />,
      label: t("navigation.jobPostings"),
    },
    {
      href: `/${locale}/dashboard/job-questions`,
      icon: <LayersIcon size="sm" />,
      label: t("navigation.jobQuestions"),
    },
  ]

  // Interviews dropdown items
  const interviewsItems = [
    {
      href: `/${locale}/dashboard/interviewers`,
      icon: <InterviewersIcon size="sm" />,
      label: t("navigation.interviewerPool"),
    },
    {
      href: `/${locale}/dashboard/interviews/templates`,
      icon: <LayersIcon size="sm" />,
      label: t("navigation.interviewTemplates"),
    },
    {
      href: `/${locale}/dashboard/interviews/reminders`,
      icon: <BellIcon size="sm" />,
      label: t("navigation.reminders"),
    },
  ]

  // Admin dropdown items
  const adminItems = [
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
      href: `/${locale}/dashboard/roles`,
      icon: <ShieldIcon size="sm" />,
      label: t("navigation.roles"),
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

  // User menu items
  const userMenuItems = [
    {
      href: `/${locale}/dashboard/account`,
      icon: <UsersIcon size="sm" />,
      label: t("navigation.account"),
    },
    ...(user?.role === "SUPERADMIN"
      ? [
          {
            href: `/${locale}/superadmin`,
            icon: <SuperadminIcon size="sm" />,
            label: t("navigation.superadmin"),
          },
        ]
      : []),
  ]

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/")

  return (
    <Header
      className={cn(
        "fixed top-0 right-0 left-0 z-50 h-12",
        "bg-gradient-to-r from-[#8a0194] to-[#7a0184]",
        "border-b border-white/10"
      )}
    >
      <div className="flex h-full items-center">
        {/* Logo */}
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
            <TopNavDropdown
              label={t("navigation.jobs")}
              icon={<BriefcaseIcon size="xs" filled />}
              items={jobsItems}
            />
            <TopNavItem
              href={`/${locale}/dashboard/email-templates`}
              icon={<MailIcon size="xs" filled />}
              label={t("navigation.emailTemplates")}
            />
            <TopNavDropdown
              label={t("navigation.interviews")}
              icon={<InterviewersIcon size="xs" filled />}
              items={interviewsItems}
            />
            <TopNavItem
              href={`/${locale}/dashboard/analytics`}
              icon={<BarChartIcon size="xs" filled />}
              label={t("navigation.analytics")}
            />
          </Nav>

          {/* Right: Search + Admin Dropdown + User Dropdown */}
          <div className="flex items-center gap-3">
            {/* Unified Search */}
            <UnifiedSearchInput />
            {canManageMembers && (
              <TopNavDropdown
                label={t("navigation.admin")}
                icon={<ShieldIcon size="xs" filled />}
                items={adminItems}
                align="right"
                minWidth="240px"
              />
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

                {isUserMenuOpen && (
                  <div
                    className={cn(
                      "absolute top-full right-0 mt-1",
                      "min-w-[280px]",
                      "rounded-sm bg-white",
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

                    {/* Menu Items */}
                    <div className="border-b border-gray-100 p-1.5">
                      {userMenuItems.map((item) => (
                        <GuardedLink
                          key={item.href}
                          href={item.href}
                          className={cn(
                            "flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-all duration-150",
                            isActive(item.href)
                              ? "bg-purple-50 text-purple-700"
                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                          )}
                        >
                          <span
                            className={cn(
                              "shrink-0",
                              isActive(item.href) ? "text-purple-500" : "text-gray-400"
                            )}
                          >
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </GuardedLink>
                      ))}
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
            )}
          </div>
        </div>
      </div>
    </Header>
  )
}
