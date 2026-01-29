"use client"

import { ArticleHeader, Breadcrumbs, Callout, NextPrevNavigation } from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function IntegrationsPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const calendarSupported =
    tObj<Record<string, string>>("help.admin.integrations.calendar.supported") ?? {}
  const calendarSetup = tObj<Record<string, string>>("help.admin.integrations.calendar.setup") ?? {}
  const calendarFeatures =
    tObj<Record<string, string>>("help.admin.integrations.calendar.features.items") ?? {}
  const emailSupported =
    tObj<Record<string, string>>("help.admin.integrations.email.supported") ?? {}
  const emailBenefits =
    tObj<Record<string, string>>("help.admin.integrations.email.benefits.items") ?? {}
  const troubleshooting =
    tObj<Record<string, { problem: string; solution: string }>>(
      "help.admin.integrations.troubleshooting.issues"
    ) ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.admin"),
            href: "/help/admin/organization-settings",
          },
          { label: t("help.admin.integrations.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z"
            />
          </svg>
        }
        title={t("help.admin.integrations.title")}
        description={t("help.admin.integrations.lead")}
        readingTime={t("help.admin.integrations.readingTime")}
      />

      {/* Overview */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.integrations.overview.title")}
        </h2>
        <p className="text-gray-600">{t("help.admin.integrations.overview.description")}</p>
      </section>

      {/* Calendar Integration */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.integrations.calendar.title")}
        </h2>
        <p className="mb-4 text-gray-600">{t("help.admin.integrations.calendar.description")}</p>

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          {Object.values(calendarSupported).map((provider, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-5 w-5 flex-shrink-0 text-[#80018a]"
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
              <span className="text-sm text-gray-700">{provider}</span>
            </div>
          ))}
        </div>

        <h3 className="mb-3 font-medium text-gray-900">
          {t("help.admin.integrations.calendar.setup.title")}
        </h3>
        <div className="mb-6 space-y-2">
          {Object.entries(calendarSetup)
            .filter(([key]) => key !== "title")
            .map(([key, step]) => (
              <div
                key={key}
                className="flex items-center gap-3 rounded-sm border border-gray-200 bg-white p-3"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#80018a] text-xs font-medium text-white">
                  {key.replace("step", "")}
                </span>
                <span className="text-sm text-gray-700">{step}</span>
              </div>
            ))}
        </div>

        <h3 className="mb-3 font-medium text-gray-900">
          {t("help.admin.integrations.calendar.features.title")}
        </h3>
        <div className="space-y-2">
          {Object.values(calendarFeatures).map((feature, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-4 w-4 flex-shrink-0 text-green-500"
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

      {/* Email Integration */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.integrations.email.title")}
        </h2>
        <p className="mb-4 text-gray-600">{t("help.admin.integrations.email.description")}</p>

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          {Object.values(emailSupported).map((provider, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-5 w-5 flex-shrink-0 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <span className="text-sm text-gray-700">{provider}</span>
            </div>
          ))}
        </div>

        <h3 className="mb-3 font-medium text-gray-900">
          {t("help.admin.integrations.email.benefits.title")}
        </h3>
        <div className="space-y-2">
          {Object.values(emailBenefits).map((benefit, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-4 w-4 flex-shrink-0 text-green-500"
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
              <span className="text-sm text-gray-700">{benefit}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Troubleshooting */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.admin.integrations.troubleshooting.title")}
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
        Connect your calendar and email integrations to get the most out of Crocova. This enables
        automatic scheduling, conflict detection, and professional email communications.
      </Callout>

      <NextPrevNavigation
        previous={{
          title: t("help.admin.memberManagement.title"),
          href: "/help/admin/member-management",
        }}
        next={{
          title: t("help.introduction.welcome.title"),
          href: "/help",
        }}
      />
    </div>
  )
}
