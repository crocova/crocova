"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function ManagingApplicationsPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const locations =
    tObj<Record<string, string>>("help.jobs.managingApplications.viewingApplications.locations") ??
    {}
  const statuses =
    tObj<
      Record<
        string,
        {
          name: string
          description: string
        }
      >
    >("help.jobs.managingApplications.applicationStatus.statuses") ?? {}
  const bulkActions =
    tObj<Record<string, string>>("help.jobs.managingApplications.bulkActions.actions") ?? {}
  const profileSections =
    tObj<Record<string, string>>("help.jobs.managingApplications.candidateProfile.sections") ?? {}
  const practices =
    tObj<Record<string, string>>("help.jobs.managingApplications.bestPractices.practices") ?? {}

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new":
        return "bg-blue-100 text-blue-800"
      case "reviewing":
        return "bg-yellow-100 text-yellow-800"
      case "shortlisted":
        return "bg-purple-100 text-purple-800"
      case "interviewing":
        return "bg-indigo-100 text-indigo-800"
      case "offered":
        return "bg-green-100 text-green-800"
      case "hired":
        return "bg-green-200 text-green-900"
      case "rejected":
        return "bg-red-100 text-red-800"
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
            label: t("help.common.navigation.sections.jobs"),
            href: "/help/jobs/creating-jobs",
          },
          { label: t("help.jobs.managingApplications.title") },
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
        title={t("help.jobs.managingApplications.title")}
        description={t("help.jobs.managingApplications.lead")}
        readingTime={t("help.jobs.managingApplications.readingTime")}
      />

      {/* Viewing Applications */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.managingApplications.viewingApplications.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.jobs.managingApplications.viewingApplications.description")}
        </p>

        <div className="space-y-2">
          {Object.entries(locations).map(([key, value]) => (
            <div
              key={key}
              className="flex items-center gap-3 rounded-sm border border-gray-200 bg-white p-3"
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
                  d="M9 5l7 7-7 7"
                />
              </svg>
              <span className="text-sm text-gray-700">{value}</span>
            </div>
          ))}
        </div>

        <p className="mt-4 text-sm text-gray-600">
          {t("help.jobs.managingApplications.viewingApplications.info")}
        </p>
      </section>

      {/* Application Status */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.managingApplications.applicationStatus.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.jobs.managingApplications.applicationStatus.description")}
        </p>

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

      {/* Reviewing Applications */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.jobs.managingApplications.reviewingApplications.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.jobs.managingApplications.reviewingApplications.step1.title")}
            description={t(
              "help.jobs.managingApplications.reviewingApplications.step1.description"
            )}
          />

          <StepCard
            stepNumber={2}
            title={t("help.jobs.managingApplications.reviewingApplications.step2.title")}
            description={t(
              "help.jobs.managingApplications.reviewingApplications.step2.description"
            )}
          />

          <StepCard
            stepNumber={3}
            title={t("help.jobs.managingApplications.reviewingApplications.step3.title")}
            description={t(
              "help.jobs.managingApplications.reviewingApplications.step3.description"
            )}
          />

          <StepCard
            stepNumber={4}
            title={t("help.jobs.managingApplications.reviewingApplications.step4.title")}
            description={t(
              "help.jobs.managingApplications.reviewingApplications.step4.description"
            )}
          />
        </div>
      </section>

      {/* Bulk Actions */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.managingApplications.bulkActions.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.jobs.managingApplications.bulkActions.description")}
        </p>

        <div className="grid gap-2 sm:grid-cols-2">
          {Object.values(bulkActions).map((action, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-4 w-4 flex-shrink-0 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 10h16M4 14h16M4 18h16"
                />
              </svg>
              <span className="text-sm text-gray-700">{action}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Candidate Profile */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.managingApplications.candidateProfile.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.jobs.managingApplications.candidateProfile.description")}
        </p>

        <div className="space-y-2">
          {Object.values(profileSections).map((section, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-sm border border-gray-200 bg-white p-3"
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

      {/* Best Practices */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.managingApplications.bestPractices.title")}
        </h2>
        <div className="space-y-2">
          {Object.values(practices).map((practice, i) => (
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

        <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
          Set up automated email templates to keep candidates informed about their application
          status. This improves candidate experience and saves time.
        </Callout>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.jobs.careerPage.title"),
          href: "/help/jobs/career-page",
        }}
        next={{
          title: t("help.scheduler.title"),
          href: "/help/scheduler",
        }}
      />
    </div>
  )
}
