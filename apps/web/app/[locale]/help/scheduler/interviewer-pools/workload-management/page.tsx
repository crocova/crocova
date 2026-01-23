"use client"

import { ArticleHeader, Breadcrumbs, Callout, NextPrevNavigation } from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function WorkloadManagementPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const whyItMattersProblems =
    tObj<Record<string, string>>("help.pools.workloadManagement.whyItMatters.problems") ?? {}
  const howToSetSteps =
    tObj<Record<string, string>>("help.pools.workloadManagement.workloadLimits.howToSet.steps") ??
    {}
  const monitoringMetrics =
    tObj<Record<string, string>>("help.pools.workloadManagement.monitoring.metrics") ?? {}
  const balancingTips =
    tObj<Record<string, { title: string; description: string }>>(
      "help.pools.workloadManagement.balancing.tips"
    ) ?? {}
  const bestPracticesList =
    tObj<Record<string, string>>("help.pools.workloadManagement.bestPractices.practices") ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.scheduler"), href: "/help/scheduler" },
          {
            label: t("help.common.navigation.items.interviewerPools"),
            href: "/help/scheduler/interviewer-pools/creating-pools",
          },
          { label: t("help.pools.workloadManagement.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
            />
          </svg>
        }
        title={t("help.pools.workloadManagement.title")}
        description={t("help.pools.workloadManagement.lead")}
        readingTime={t("help.pools.workloadManagement.readingTime")}
      />

      {/* Why It Matters */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.workloadManagement.whyItMatters.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.pools.workloadManagement.whyItMatters.description")}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.values(whyItMattersProblems).map((problem, i) => (
            <div
              key={i}
              className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4"
            >
              <svg
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span className="text-sm text-red-700">{problem}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Workload Limits */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.workloadManagement.workloadLimits.title")}
        </h2>
        <p className="mb-6 text-gray-600">
          {t("help.pools.workloadManagement.workloadLimits.description")}
        </p>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          {/* Daily Limit */}
          <div className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100">
                <svg
                  className="h-4 w-4 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.pools.workloadManagement.workloadLimits.dailyLimit.title")}
              </h3>
            </div>
            <p className="mb-3 text-sm text-gray-600">
              {t("help.pools.workloadManagement.workloadLimits.dailyLimit.description")}
            </p>
            <div className="mb-2 rounded-sm bg-green-50 px-3 py-2">
              <span className="text-sm font-medium text-green-700">
                Recommended:{" "}
                {t("help.pools.workloadManagement.workloadLimits.dailyLimit.recommended")}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              {t("help.pools.workloadManagement.workloadLimits.dailyLimit.tip")}
            </p>
          </div>

          {/* Weekly Limit */}
          <div className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-100">
                <svg
                  className="h-4 w-4 text-purple-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.pools.workloadManagement.workloadLimits.weeklyLimit.title")}
              </h3>
            </div>
            <p className="mb-3 text-sm text-gray-600">
              {t("help.pools.workloadManagement.workloadLimits.weeklyLimit.description")}
            </p>
            <div className="mb-2 rounded-sm bg-green-50 px-3 py-2">
              <span className="text-sm font-medium text-green-700">
                Recommended:{" "}
                {t("help.pools.workloadManagement.workloadLimits.weeklyLimit.recommended")}
              </span>
            </div>
            <p className="text-xs text-gray-500">
              {t("help.pools.workloadManagement.workloadLimits.weeklyLimit.tip")}
            </p>
          </div>
        </div>

        {/* How to Set */}
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-5">
          <h3 className="mb-4 font-semibold text-gray-900">
            {t("help.pools.workloadManagement.workloadLimits.howToSet.title")}
          </h3>
          <ol className="space-y-2">
            {Object.values(howToSetSteps).map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#80018a] text-xs font-medium text-white">
                  {i + 1}
                </span>
                <span className="text-sm text-gray-700">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Monitoring Workload */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.workloadManagement.monitoring.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.pools.workloadManagement.monitoring.description")}
        </p>
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          {Object.values(monitoringMetrics).map((metric, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-sm border border-gray-200 bg-white p-3"
            >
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
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              <span className="text-sm text-gray-700">{metric}</span>
            </div>
          ))}
        </div>
        <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
          {t("help.pools.workloadManagement.monitoring.where")}
        </Callout>
      </section>

      {/* Balancing Tips */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.workloadManagement.balancing.title")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.values(balancingTips).map((tip, i) => (
            <div key={i} className="rounded-lg border border-gray-200 bg-white p-4">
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
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                  />
                </svg>
                <h3 className="font-medium text-gray-900">{tip.title}</h3>
              </div>
              <p className="text-sm text-gray-600">{tip.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Best Practices */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.workloadManagement.bestPractices.title")}
        </h2>
        <div className="space-y-2">
          {Object.values(bestPracticesList).map((practice, i) => (
            <div
              key={i}
              className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500"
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

      {/* Troubleshooting */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.workloadManagement.troubleshooting.title")}
        </h2>
        <div className="space-y-4">
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="mb-2 flex items-center gap-2">
              <svg
                className="h-5 w-5 text-amber-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span className="font-medium text-amber-800">
                {t("help.pools.workloadManagement.troubleshooting.noAvailability.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.pools.workloadManagement.troubleshooting.noAvailability.solution")}
            </p>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="mb-2 flex items-center gap-2">
              <svg
                className="h-5 w-5 text-amber-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span className="font-medium text-amber-800">
                {t("help.pools.workloadManagement.troubleshooting.uneven.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.pools.workloadManagement.troubleshooting.uneven.solution")}
            </p>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="mb-2 flex items-center gap-2">
              <svg
                className="h-5 w-5 text-amber-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span className="font-medium text-amber-800">
                {t("help.pools.workloadManagement.troubleshooting.overwhelmed.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.pools.workloadManagement.troubleshooting.overwhelmed.solution")}
            </p>
          </div>
        </div>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.pools.selectionModes.title"),
          href: "/help/scheduler/interviewer-pools/selection-modes",
        }}
        next={{
          title: t("help.availability.settingAvailability.title"),
          href: "/help/scheduler/availability/setting-availability",
        }}
      />
    </div>
  )
}
