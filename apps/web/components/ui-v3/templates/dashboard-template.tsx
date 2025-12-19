"use client"

import type { ApplicationAnalyticsDto, ApplicationTimeSeriesDto } from "@crocova/types"

import { useTranslations } from "@/lib/i18n"

import { Heading } from "../atoms/heading"
import { BrainIcon, CheckIcon, ClockIcon, SparklesIcon, TeamsIcon, UsersIcon } from "../atoms/icons"
import { AnalyticsStatCard } from "../molecules/analytics-stat-card"
import { ApplicationsChart } from "../molecules/applications-chart"
import { ScoreTrendChart } from "../molecules/score-trend-chart"

interface DashboardTemplateProps {
  readonly userName: string | undefined
  readonly analytics: ApplicationAnalyticsDto | null
  readonly timeSeries: ApplicationTimeSeriesDto | null
  readonly isLoading: boolean
  readonly hasOrganization: boolean
}

export function DashboardTemplate({
  userName,
  analytics,
  timeSeries,
  isLoading,
  hasOrganization,
}: DashboardTemplateProps) {
  const t = useTranslations()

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

  // Calculate trend labels
  const getWeeklyTrendLabel = () => {
    if (!analytics) return undefined
    const diff = analytics.applicationsThisWeek - analytics.applicationsLastWeek
    if (diff === 0) return t("dashboard.analytics.vsLastWeek")
    const sign = diff > 0 ? "+" : ""
    return `${sign}${diff} ${t("dashboard.analytics.vsLastWeek")}`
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

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Row 1-2: Primary metrics + Applications chart */}
        <AnalyticsStatCard
          label={t("dashboard.analytics.totalApplications")}
          value={analytics?.totalApplications ?? null}
          icon={<UsersIcon size="md" />}
          color="purple"
          isLoading={isLoading}
        />
        <AnalyticsStatCard
          label={t("dashboard.analytics.applicationsThisWeek")}
          value={analytics?.applicationsThisWeek ?? null}
          icon={<ClockIcon size="md" />}
          trend={analytics?.weeklyTrend}
          trendLabel={getWeeklyTrendLabel()}
          color="blue"
          isLoading={isLoading}
        />
        <ApplicationsChart
          data={timeSeries?.applicationsOverTime ?? []}
          title={t("dashboard.analytics.applicationsOverTime")}
          className="md:col-span-2 md:row-span-2"
          isLoading={isLoading}
        />
        <AnalyticsStatCard
          label={t("dashboard.analytics.averageCvScore")}
          value={analytics?.averageCvScore ?? null}
          icon={<BrainIcon size="md" />}
          suffix="/100"
          color="purple"
          isLoading={isLoading}
        />
        <AnalyticsStatCard
          label={t("dashboard.analytics.cvPassRate")}
          value={analytics?.cvPassRate ?? null}
          icon={<CheckIcon size="md" />}
          suffix="%"
          color="green"
          isLoading={isLoading}
        />

        {/* Row 3: CV Score Trend - full width */}
        <ScoreTrendChart
          data={timeSeries?.avgScoreOverTime ?? []}
          title={t("dashboard.analytics.cvScoreTrend")}
          threshold={70}
          className="md:col-span-2 lg:col-span-4"
          isLoading={isLoading}
        />

        {/* Row 4: Secondary metrics */}
        <AnalyticsStatCard
          label={t("dashboard.analytics.topScoringCvs")}
          value={analytics?.topScoringCvs ?? null}
          icon={<SparklesIcon size="md" />}
          color="amber"
          isLoading={isLoading}
        />
        <AnalyticsStatCard
          label={t("dashboard.analytics.activeCandidates")}
          value={analytics?.activeCandidates ?? null}
          icon={<UsersIcon size="md" />}
          color="blue"
          isLoading={isLoading}
        />
        <AnalyticsStatCard
          label={t("dashboard.analytics.screeningPassThroughRate")}
          value={analytics?.screeningPassThroughRate ?? null}
          icon={<CheckIcon size="md" />}
          suffix="%"
          color="green"
          isLoading={isLoading}
        />
        <AnalyticsStatCard
          label={t("dashboard.analytics.pendingReview")}
          value={analytics?.pendingReview ?? null}
          icon={<ClockIcon size="md" />}
          color="amber"
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
