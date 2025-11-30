"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"

import type { TeamWithDetailsDto } from "@crocova/types"

import { Button } from "@/components/ui-v3/atoms/button"
import { MailIcon, SettingsIcon, TeamsIcon, UsersIcon } from "@/components/ui-v3/atoms/icons"
import { CardContainer } from "@/components/ui-v3/molecules/card-container"
import { LoadingSkeleton, PageHeaderSkeleton } from "@/components/ui-v3/molecules/loading-skeleton"
import { useAuth } from "@/contexts/auth"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"

interface Stats {
  totalMembers: number
  activeTeams: number
  pendingInvitations: number
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { currentOrganization, canManageMembers } = useOrganization()
  const params = useParams()
  const locale = (params?.locale as string) || "en"

  const [stats, setStats] = useState<Stats>({
    totalMembers: 0,
    activeTeams: 0,
    pendingInvitations: 0,
  })
  const [teams, setTeams] = useState<TeamWithDetailsDto[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!currentOrganization) {
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)

        // Fetch data in parallel
        const [teamsData, membersData, invitationsData] = await Promise.all([
          apiClient.getTeams(currentOrganization.id),
          apiClient.getOrganizationMembers(currentOrganization.id),
          canManageMembers
            ? apiClient.getOrganizationInvitations(currentOrganization.id)
            : Promise.resolve([]),
        ])

        setTeams(teamsData)
        setStats({
          totalMembers: membersData.length,
          activeTeams: teamsData.length,
          pendingInvitations: invitationsData.filter((i) => i.status === "PENDING").length,
        })
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [currentOrganization, canManageMembers])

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
      label: "Total Members",
      value: stats.totalMembers.toString(),
      icon: <UsersIcon size="md" />,
      color: "purple" as const,
      href: `/${locale}/dashboard/members`,
    },
    {
      label: "Active Teams",
      value: stats.activeTeams.toString(),
      icon: <TeamsIcon size="md" />,
      color: "blue" as const,
      href: `/${locale}/dashboard/teams`,
    },
    ...(canManageMembers
      ? [
          {
            label: "Pending Invitations",
            value: stats.pendingInvitations.toString(),
            icon: <MailIcon size="md" />,
            color: "amber" as const,
            href: `/${locale}/dashboard/invitations`,
          },
        ]
      : []),
  ]

  // Show loading state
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

  // Show empty state if no organization
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 text-[#a800b7]">
            <TeamsIcon size="lg" />
          </div>
          <h2 className="mb-2 text-xl font-semibold text-gray-900">No Organization</h2>
          <p className="mb-4 text-gray-600">Create an organization to get started</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-primary text-3xl font-bold text-gray-900">Overview</h1>
        <p className="mt-1 text-gray-600">Welcome back, {user?.name || "User"}</p>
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
              <h2 className="text-lg font-semibold text-gray-900">Teams</h2>
              <Link
                href={`/${locale}/dashboard/teams`}
                className="text-sm font-medium text-[#a800b7] hover:text-[#8a0194]"
              >
                View all
              </Link>
            </div>
            {teams.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-gray-500">No teams yet</p>
                <Link
                  href={`/${locale}/dashboard/teams`}
                  className="mt-2 inline-block text-sm font-medium text-[#a800b7] hover:text-[#8a0194]"
                >
                  Create your first team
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
                          {team.memberCount || 0} member{(team.memberCount || 0) !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/${locale}/dashboard/teams`}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      View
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
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Quick Actions</h2>
            <div className="space-y-3">
              {canManageMembers && (
                <Link href={`/${locale}/dashboard/invitations`} className="block">
                  <Button variant="default" className="w-full justify-start">
                    <MailIcon size="md" />
                    <span className="ml-2">Invite Member</span>
                  </Button>
                </Link>
              )}
              <Link href={`/${locale}/dashboard/teams`} className="block">
                <Button variant="outline" className="w-full justify-start">
                  <TeamsIcon size="md" />
                  <span className="ml-2">Create Team</span>
                </Button>
              </Link>
              <Link href={`/${locale}/dashboard/settings`} className="block">
                <Button variant="ghost" className="w-full justify-start">
                  <SettingsIcon size="md" />
                  <span className="ml-2">Settings</span>
                </Button>
              </Link>
            </div>
          </CardContainer>
        </div>
      </div>
    </div>
  )
}
