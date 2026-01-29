"use client"

import { ArticleHeader, Breadcrumbs, Callout, NextPrevNavigation } from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function ManagingExecutionsPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const kanbanFeatures =
    tObj<Record<string, string>>("help.journeys.managingExecutions.kanbanView.features") ?? {}
  const statuses =
    tObj<Record<string, { name: string; description: string }>>(
      "help.journeys.managingExecutions.executionStatuses.statuses"
    ) ?? {}
  const reviewSections =
    tObj<Record<string, string>>("help.journeys.managingExecutions.reviewingCandidates.sections") ??
    {}
  const actions =
    tObj<Record<string, { title: string; description: string }>>(
      "help.journeys.managingExecutions.takingAction.actions"
    ) ?? {}
  const troubleshooting =
    tObj<Record<string, { problem: string; solution: string }>>(
      "help.journeys.managingExecutions.troubleshooting.issues"
    ) ?? {}

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-100 text-blue-800"
      case "waiting":
        return "bg-yellow-100 text-yellow-800"
      case "pendingApproval":
        return "bg-purple-100 text-purple-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "failed":
        return "bg-red-100 text-red-800"
      case "cancelled":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.journeys"),
            href: "/help/journeys/overview",
          },
          { label: t("help.journeys.managingExecutions.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
            />
          </svg>
        }
        title={t("help.journeys.managingExecutions.title")}
        description={t("help.journeys.managingExecutions.lead")}
        readingTime={t("help.journeys.managingExecutions.readingTime")}
      />

      {/* Kanban View */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.managingExecutions.kanbanView.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.journeys.managingExecutions.kanbanView.description")}
        </p>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {Object.values(kanbanFeatures).map((feature, i) => (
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
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <span className="text-sm text-gray-700">{feature}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Execution Statuses */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.managingExecutions.executionStatuses.title")}
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(statuses).map(([key, status]) => (
            <div
              key={key}
              className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-3"
            >
              <span
                className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${getStatusColor(key)}`}
              >
                {status.name}
              </span>
              <span className="text-xs text-gray-600">{status.description}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Reviewing Candidates */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.managingExecutions.reviewingCandidates.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.journeys.managingExecutions.reviewingCandidates.description")}
        </p>

        <div className="space-y-2">
          {Object.values(reviewSections).map((section, i) => (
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
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span className="text-sm text-gray-700">{section}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Taking Action */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.managingExecutions.takingAction.title")}
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(actions).map(([key, action]) => (
            <div key={key} className="rounded-sm border border-gray-200 bg-white p-4">
              <h3 className="mb-1 font-medium text-gray-900">{action.title}</h3>
              <p className="text-sm text-gray-600">{action.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Troubleshooting */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.managingExecutions.troubleshooting.title")}
        </h2>

        <div className="space-y-3">
          {Object.entries(troubleshooting).map(([key, issue]) => (
            <div key={key} className="rounded-sm border border-gray-200 bg-white p-4">
              <div className="mb-2 flex items-center gap-2">
                <svg
                  className="h-5 w-5 text-yellow-500"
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
                <span className="font-medium text-gray-900">{issue.problem}</span>
              </div>
              <p className="ml-7 text-sm text-gray-600">{issue.solution}</p>
            </div>
          ))}
        </div>
      </section>

      <Callout variant="tip" title={t("help.common.ui.tip")}>
        Check the Kanban board daily to catch any stuck or failed executions early. Quick
        intervention improves candidate experience.
      </Callout>

      <NextPrevNavigation
        previous={{
          title: t("help.journeys.notifications.title"),
          href: "/help/journeys/notifications",
        }}
        next={{
          title: t("help.introduction.welcome.title"),
          href: "/help",
        }}
      />
    </div>
  )
}
