"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

import type { TeamWithDetailsDto } from "@crocova/types"

import {
  DashboardTemplate,
  type DashboardStats,
} from "@/components/ui-v3/templates/dashboard-template"
import { useAuth } from "@/contexts/auth"
import { useOrganization } from "@/contexts/organization"
import { apiClient } from "@/lib/api/client"

export default function DashboardPage() {
  const { user } = useAuth()
  const { currentOrganization, canManageMembers } = useOrganization()
  const params = useParams()
  const locale = (params?.locale as string) || "en"

  const [stats, setStats] = useState<DashboardStats>({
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

  return (
    <DashboardTemplate
      userName={user?.name ?? undefined}
      locale={locale}
      stats={stats}
      teams={teams}
      isLoading={isLoading}
      hasOrganization={!!currentOrganization}
      canManageMembers={canManageMembers}
    />
  )
}
