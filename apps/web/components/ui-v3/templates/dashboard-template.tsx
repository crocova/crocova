"use client"

import Link from "next/link"

import type { TeamWithDetailsDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { MailIcon, SettingsIcon, TeamsIcon, UsersIcon } from "../atoms/icons"
import { CardContainer } from "../molecules/card-container"
import { LoadingSkeleton, PageHeaderSkeleton } from "../molecules/loading-skeleton"

export interface DashboardStats {
  totalMembers: number
  activeTeams: number
  pendingInvitations: number
}

interface DashboardTemplateProps {
  readonly userName: string | undefined
  readonly locale: string
  readonly stats: DashboardStats
  readonly teams: TeamWithDetailsDto[]
  readonly isLoading: boolean
  readonly hasOrganization: boolean
  readonly canManageMembers: boolean
}

export function DashboardTemplate({
  userName,
  locale,
  stats,
  teams,
  isLoading,
  hasOrganization,
  canManageMembers,
}: DashboardTemplateProps) {
  const t = useTranslations()

  const colorClasses = {
    purple: {
      bg: "bg-purple-100",
      text: "text-[#a800b7]",
    },
    blue: {
      bg: "bg-blue-100",
      text: "text-blue-600",
    },
    amber: {
      bg: "bg-amber-100",
      text: "text-amber-600",
    },
  }

  const statCards = [
    {
      label: t("dashboard.totalMembers"),
      value: stats.totalMembers.toString(),
      icon: <UsersIcon size="md" />,
      color: "purple" as const,
      href: `/${locale}/dashboard/members`,
    },
    {
      label: t("dashboard.activeTeams"),
      value: stats.activeTeams.toString(),
      icon: <TeamsIcon size="md" />,
      color: "blue" as const,
      href: `/${locale}/dashboard/teams`,
    },
    ...(canManageMembers
      ? [
          {
            label: t("dashboard.pendingInvitations"),
            value: stats.pendingInvitations.toString(),
            icon: <MailIcon size="md" />,
            color: "amber" as const,
            href: `/${locale}/dashboard/invitations`,
          },
        ]
      : []),
  ]

  // Loading state
  if (isLoading) {
    return (
      <div className="p-8">
        <PageHeaderSkeleton />
        <div className="mb-8 grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-lg bg-gray-200" />
          ))}
        </div>
        <LoadingSkeleton variant="card" count={2} />
      </div>
    )
  }

  // No organization state
  if (!hasOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 text-[#a800b7]">
            <TeamsIcon size="lg" />
          </div>
          <Heading level={2} size="lg" className="mb-2">
            {t("dashboard.noOrganization")}
          </Heading>
          <p className="mb-4 text-gray-600">{t("dashboard.createOrgToStart")}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <Heading level={1} size="2xl">
          {t("dashboard.overview")}
        </Heading>
        <p className="mt-1 text-gray-600">
          {t("dashboard.welcome", { name: userName || t("dashboard.user") })}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid gap-6 md:grid-cols-3">
        {statCards.map((stat) => {
          const colors = colorClasses[stat.color]
          return (
            <Link key={stat.label} href={stat.href}>
              <CardContainer padding="md" shadow="sm" className="transition-shadow hover:shadow-md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                    <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`rounded-lg p-3 ${colors.bg}`}>
                    <span className={colors.text}>{stat.icon}</span>
                  </div>
                </div>
              </CardContainer>
            </Link>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Teams Overview */}
        <div className="lg:col-span-2">
          <CardContainer padding="md" shadow="sm">
            <div className="mb-4 flex items-center justify-between">
              <Heading level={2} size="md">
                {t("teams.title")}
              </Heading>
              <Link
                href={`/${locale}/dashboard/teams`}
                className="text-sm font-medium text-[#a800b7] hover:text-[#8a0194]"
              >
                {t("dashboard.viewAll")}
              </Link>
            </div>
            {teams.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-gray-500">{t("teams.noTeams")}</p>
                <Link
                  href={`/${locale}/dashboard/teams`}
                  className="mt-2 inline-block text-sm font-medium text-[#a800b7] hover:text-[#8a0194]"
                >
                  {t("dashboard.createFirstTeam")}
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {teams.slice(0, 5).map((team) => (
                  <div
                    key={team.id}
                    className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-sm font-bold text-blue-600">
                        {team.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{team.name}</p>
                        <p className="text-sm text-gray-500">
                          {team.memberCount || 0}{" "}
                          {(team.memberCount || 0) !== 1
                            ? t("dashboard.membersPlural")
                            : t("dashboard.memberSingular")}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/${locale}/dashboard/teams`}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      {t("dashboard.view")}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </CardContainer>
        </div>

        {/* Quick Actions */}
        <div>
          <CardContainer padding="md" shadow="sm">
            <Heading level={2} size="md" className="mb-4">
              {t("dashboard.quickActions")}
            </Heading>
            <div className="space-y-3">
              {canManageMembers && (
                <Link href={`/${locale}/dashboard/invitations`} className="block">
                  <Button variant="default" className="w-full justify-start">
                    <MailIcon size="md" />
                    <span className="ml-2">{t("members.invite")}</span>
                  </Button>
                </Link>
              )}
              <Link href={`/${locale}/dashboard/teams`} className="block">
                <Button variant="outline" className="w-full justify-start">
                  <TeamsIcon size="md" />
                  <span className="ml-2">{t("teams.create")}</span>
                </Button>
              </Link>
              <Link href={`/${locale}/dashboard/settings`} className="block">
                <Button variant="ghost" className="w-full justify-start">
                  <SettingsIcon size="md" />
                  <span className="ml-2">{t("settings.title")}</span>
                </Button>
              </Link>
            </div>
          </CardContainer>
        </div>
      </div>
    </div>
  )
}
