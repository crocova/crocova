"use client"

import { ArticleHeader, Breadcrumbs, Callout, NextPrevNavigation } from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function AnalyticsDashboardPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const keyMetrics =
    tObj<Record<string, string>>("help.analytics.dashboardOverview.keyMetrics.metrics") ?? {}
  const chartTypes =
    tObj<Record<string, { title: string; description: string }>>(
      "help.analytics.dashboardOverview.charts.types"
    ) ?? {}
  const filterOptions =
    tObj<Record<string, string>>("help.analytics.dashboardOverview.filtering.options") ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.analytics"),
            href: "/help/analytics/dashboard",
          },
          { label: t("help.analytics.dashboardOverview.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        }
        title={t("help.analytics.dashboardOverview.title")}
        description={t("help.analytics.dashboardOverview.lead")}
        readingTime={t("help.analytics.dashboardOverview.readingTime")}
      />

      {/* What Is Analytics */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.analytics.dashboardOverview.whatIsAnalytics.title")}
        </h2>
        <p className="text-gray-600">
          {t("help.analytics.dashboardOverview.whatIsAnalytics.description")}
        </p>
      </section>

      {/* Key Metrics */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.analytics.dashboardOverview.keyMetrics.title")}
        </h2>

        <div className="grid gap-2 sm:grid-cols-2">
          {Object.values(keyMetrics).map((metric, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              <span className="text-sm text-gray-700">{metric}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Visual Reports */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.analytics.dashboardOverview.charts.title")}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(chartTypes).map(([key, chart]) => (
            <div key={key} className="rounded-sm border border-gray-200 bg-white p-4">
              <h3 className="mb-2 font-medium text-gray-900">{chart.title}</h3>
              <p className="text-sm text-gray-600">{chart.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Filtering Data */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.analytics.dashboardOverview.filtering.title")}
        </h2>

        <div className="space-y-2">
          {Object.values(filterOptions).map((option, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-4 w-4 flex-shrink-0 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                />
              </svg>
              <span className="text-sm text-gray-700">{option}</span>
            </div>
          ))}
        </div>
      </section>

      <Callout variant="tip" title={t("help.common.ui.tip")}>
        Check your analytics dashboard regularly to identify trends. Sudden drops in applications or
        increases in time-to-hire can signal issues that need attention.
      </Callout>

      <NextPrevNavigation
        previous={{
          title: t("help.admin.integrations.title"),
          href: "/help/admin/integrations",
        }}
        next={{
          title: t("help.analytics.reports.title"),
          href: "/help/analytics/reports",
        }}
      />
    </div>
  )
}
