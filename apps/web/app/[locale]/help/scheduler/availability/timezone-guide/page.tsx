"use client"

import { ArticleHeader, Breadcrumbs, Callout, NextPrevNavigation } from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function TimezoneGuidePage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const benefits =
    tObj<Record<string, string>>("help.availability.timezoneGuide.howItWorks.benefits") ?? {}
  const settingSteps =
    tObj<Record<string, string>>("help.availability.timezoneGuide.settingTimezone.steps") ?? {}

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
          { label: t("help.availability.timezoneGuide.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        }
        title={t("help.availability.timezoneGuide.title")}
        description={t("help.availability.timezoneGuide.lead")}
        readingTime={t("help.availability.timezoneGuide.readingTime")}
      />

      {/* How Timezones Work */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.timezoneGuide.howItWorks.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.availability.timezoneGuide.howItWorks.description")}
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {Object.values(benefits).map((benefit, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-4"
            >
              <svg
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600"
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
              <span className="text-sm text-green-800">{benefit}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Setting Your Timezone */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.timezoneGuide.settingTimezone.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.availability.timezoneGuide.settingTimezone.description")}
        </p>
        <ol className="mb-4 space-y-2">
          {Object.values(settingSteps).map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#80018a] text-xs font-medium text-white">
                {i + 1}
              </span>
              <span className="text-sm text-gray-700">{step}</span>
            </li>
          ))}
        </ol>
        <Callout variant="tip" title={t("help.common.ui.important")} className="mt-4">
          {t("help.availability.timezoneGuide.settingTimezone.tip")}
        </Callout>
      </section>

      {/* Candidate Timezone */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.timezoneGuide.candidateTimezone.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.availability.timezoneGuide.candidateTimezone.description")}
        </p>

        <div className="rounded-lg border border-blue-200 bg-blue-50 p-5">
          <h3 className="mb-3 font-semibold text-blue-900">Example</h3>
          <p className="mb-3 text-sm text-blue-800">
            {t("help.availability.timezoneGuide.candidateTimezone.example.scenario")}
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                Los Angeles
              </span>
              <span className="text-sm text-blue-800">
                {t("help.availability.timezoneGuide.candidateTimezone.example.candidateLA")}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                London
              </span>
              <span className="text-sm text-blue-800">
                {t("help.availability.timezoneGuide.candidateTimezone.example.candidateLondon")}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Common Scenarios */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.timezoneGuide.commonScenarios.title")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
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
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.availability.timezoneGuide.commonScenarios.remote.title")}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.availability.timezoneGuide.commonScenarios.remote.description")}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100">
                <svg
                  className="h-4 w-4 text-orange-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.availability.timezoneGuide.commonScenarios.travel.title")}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.availability.timezoneGuide.commonScenarios.travel.description")}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                <svg
                  className="h-4 w-4 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.availability.timezoneGuide.commonScenarios.global.title")}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.availability.timezoneGuide.commonScenarios.global.description")}
            </p>
          </div>
        </div>
      </section>

      {/* Troubleshooting */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.timezoneGuide.troubleshooting.title")}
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
                {t("help.availability.timezoneGuide.troubleshooting.wrongTimes.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.availability.timezoneGuide.troubleshooting.wrongTimes.solution")}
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
                {t("help.availability.timezoneGuide.troubleshooting.confusion.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.availability.timezoneGuide.troubleshooting.confusion.solution")}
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
                {t("help.availability.timezoneGuide.troubleshooting.dstIssue.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.availability.timezoneGuide.troubleshooting.dstIssue.solution")}
            </p>
          </div>
        </div>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.availability.blockedTime.title"),
          href: "/help/scheduler/availability/blocked-time",
        }}
        next={{
          title: t("help.availability.calendarSync.title"),
          href: "/help/scheduler/availability/calendar-sync",
        }}
      />
    </div>
  )
}
