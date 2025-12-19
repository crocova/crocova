"use client"

import { useEffect, useState } from "react"

import type { ApplicationAnalyticsDto, ApplicationTimeSeriesDto } from "@crocova/types"

import { DashboardTemplate } from "@/components/ui-v3/templates/dashboard-template"
import { useAuth } from "@/contexts/auth"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

export default function DashboardPage() {
  const { user } = useAuth()
  const { currentOrganization } = useOrganization()
  const notify = useNotification()
  const t = useTranslations()

  const [analytics, setAnalytics] = useState<ApplicationAnalyticsDto | null>(null)
  const [timeSeries, setTimeSeries] = useState<ApplicationTimeSeriesDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!currentOrganization) {
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        const [analyticsData, timeSeriesData] = await Promise.all([
          apiClient.getApplicationAnalytics(currentOrganization.id),
          apiClient.getApplicationTimeSeries(currentOrganization.id),
        ])
        setAnalytics(analyticsData)
        setTimeSeries(timeSeriesData)
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
        notify.error(t("notifications.fetchFailed"))
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- notify and t should not trigger refetch
  }, [currentOrganization])

  return (
    <DashboardTemplate
      userName={user?.name ?? undefined}
      analytics={analytics}
      timeSeries={timeSeries}
      isLoading={isLoading}
      hasOrganization={!!currentOrganization}
    />
  )
}
