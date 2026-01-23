"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function SettingAvailabilityPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const whyMatters =
    tObj<Record<string, string>>(
      "help.availability.settingAvailability.whatIsAvailability.whyMatters"
    ) ?? {}
  const bestPractices =
    tObj<Record<string, string>>("help.availability.settingAvailability.bestPractices.practices") ??
    {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.scheduler"), href: "/help/scheduler" },
          {
            label: t("help.common.navigation.items.availability"),
            href: "/help/scheduler/availability/setting-availability",
          },
          { label: t("help.availability.settingAvailability.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        }
        title={t("help.availability.settingAvailability.title")}
        description={t("help.availability.settingAvailability.lead")}
        readingTime={t("help.availability.settingAvailability.readingTime")}
      />

      {/* What Is Availability */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.settingAvailability.whatIsAvailability.title")}
        </h2>
        <p className="mb-6 text-gray-600">
          {t("help.availability.settingAvailability.whatIsAvailability.description")}
        </p>

        <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-5">
          <h3 className="mb-3 font-semibold text-gray-900">
            {t("help.availability.settingAvailability.whatIsAvailability.whyMatters.title")}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(whyMatters)
              .filter(([key]) => key !== "title")
              .map(([key, value]) => (
                <div key={key} className="flex items-start gap-2">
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
                  <span className="text-sm text-gray-700">{value}</span>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* Setting Up Weekly Schedule */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.settingAvailability.weeklySchedule.title")}
        </h2>
        <p className="mb-6 text-gray-600">
          {t("help.availability.settingAvailability.weeklySchedule.description")}
        </p>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.availability.settingAvailability.weeklySchedule.step1.title")}
            description={t(
              "help.availability.settingAvailability.weeklySchedule.step1.description"
            )}
          />
          <StepCard
            stepNumber={2}
            title={t("help.availability.settingAvailability.weeklySchedule.step2.title")}
            description={t(
              "help.availability.settingAvailability.weeklySchedule.step2.description"
            )}
          />
          <StepCard
            stepNumber={3}
            title={t("help.availability.settingAvailability.weeklySchedule.step3.title")}
            description={t(
              "help.availability.settingAvailability.weeklySchedule.step3.description"
            )}
          />
          <StepCard
            stepNumber={4}
            title={t("help.availability.settingAvailability.weeklySchedule.step4.title")}
            description={t(
              "help.availability.settingAvailability.weeklySchedule.step4.description"
            )}
          />
        </div>

        <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
          {t("help.availability.settingAvailability.weeklySchedule.tip")}
        </Callout>
      </section>

      {/* Multiple Time Slots */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.settingAvailability.multipleSlots.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.availability.settingAvailability.multipleSlots.description")}
        </p>

        <div className="rounded-lg border border-blue-200 bg-blue-50 p-5">
          <h3 className="mb-3 font-semibold text-blue-900">
            {t("help.availability.settingAvailability.multipleSlots.example.title")}
          </h3>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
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
              <span className="text-sm text-blue-800">
                {t("help.availability.settingAvailability.multipleSlots.example.morning")}
              </span>
            </div>
            <div className="flex items-center gap-2">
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
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                />
              </svg>
              <span className="text-sm text-blue-800">
                {t("help.availability.settingAvailability.multipleSlots.example.afternoon")}
              </span>
            </div>
          </div>
          <p className="mt-3 text-sm text-blue-700">
            {t("help.availability.settingAvailability.multipleSlots.example.explanation")}
          </p>
        </div>
      </section>

      {/* Best Practices */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.settingAvailability.bestPractices.title")}
        </h2>
        <div className="space-y-2">
          {Object.values(bestPractices).map((practice, i) => (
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

      {/* Common Issues */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.settingAvailability.commonIssues.title")}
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
                {t("help.availability.settingAvailability.commonIssues.noSlots.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.availability.settingAvailability.commonIssues.noSlots.solution")}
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
                {t("help.availability.settingAvailability.commonIssues.wrongTimes.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.availability.settingAvailability.commonIssues.wrongTimes.solution")}
            </p>
          </div>
        </div>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.pools.workloadManagement.title"),
          href: "/help/scheduler/interviewer-pools/workload-management",
        }}
        next={{
          title: t("help.availability.blockedTime.title"),
          href: "/help/scheduler/availability/blocked-time",
        }}
      />
    </div>
  )
}
