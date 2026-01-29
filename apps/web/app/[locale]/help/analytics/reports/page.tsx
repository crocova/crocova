"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function ReportsPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const reportTypes =
    tObj<Record<string, { title: string; description: string }>>(
      "help.analytics.reports.availableReports.types"
    ) ?? {}
  const exportFormats =
    tObj<Record<string, string>>("help.analytics.reports.exportFormats.formats") ?? {}
  const bestPractices =
    tObj<Record<string, string>>("help.analytics.reports.bestPractices.tips") ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.analytics"),
            href: "/help/analytics/dashboard",
          },
          { label: t("help.analytics.reports.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        }
        title={t("help.analytics.reports.title")}
        description={t("help.analytics.reports.lead")}
        readingTime={t("help.analytics.reports.readingTime")}
      />

      {/* Overview */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.analytics.reports.overview.title")}
        </h2>
        <p className="text-gray-600">{t("help.analytics.reports.overview.description")}</p>
      </section>

      {/* Available Reports */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.analytics.reports.availableReports.title")}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(reportTypes).map(([key, report]) => (
            <div key={key} className="rounded-sm border border-gray-200 bg-white p-4">
              <div className="mb-2 flex items-center gap-2">
                <svg
                  className="h-5 w-5 text-[#80018a]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <h3 className="font-medium text-gray-900">{report.title}</h3>
              </div>
              <p className="text-sm text-gray-600">{report.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Generating Reports */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.analytics.reports.generating.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.analytics.reports.generating.step1.title")}
            description={t("help.analytics.reports.generating.step1.description")}
          />
          <StepCard
            stepNumber={2}
            title={t("help.analytics.reports.generating.step2.title")}
            description={t("help.analytics.reports.generating.step2.description")}
          />
          <StepCard
            stepNumber={3}
            title={t("help.analytics.reports.generating.step3.title")}
            description={t("help.analytics.reports.generating.step3.description")}
          />
          <StepCard
            stepNumber={4}
            title={t("help.analytics.reports.generating.step4.title")}
            description={t("help.analytics.reports.generating.step4.description")}
          />
        </div>
      </section>

      {/* Export Formats */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.analytics.reports.exportFormats.title")}
        </h2>

        <div className="space-y-2">
          {Object.values(exportFormats).map((format, i) => (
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
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              <span className="text-sm text-gray-700">{format}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Best Practices */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.analytics.reports.bestPractices.title")}
        </h2>

        <div className="space-y-2">
          {Object.values(bestPractices).map((practice, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span className="text-sm text-gray-700">{practice}</span>
            </div>
          ))}
        </div>
      </section>

      <Callout variant="tip" title={t("help.common.ui.tip")}>
        Export reports regularly and keep historical records. This helps you track progress over
        time and demonstrate improvements to stakeholders.
      </Callout>

      <NextPrevNavigation
        previous={{
          title: t("help.analytics.dashboardOverview.title"),
          href: "/help/analytics/dashboard",
        }}
        next={{
          title: t("help.introduction.welcome.title"),
          href: "/help",
        }}
      />
    </div>
  )
}
