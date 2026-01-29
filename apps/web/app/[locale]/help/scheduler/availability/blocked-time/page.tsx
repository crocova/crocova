"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function BlockedTimePage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const useCases =
    tObj<Record<string, string>>("help.availability.blockedTime.whatIsBlockedTime.useCases") ?? {}
  const calendarSyncReasons =
    tObj<Record<string, string>>("help.availability.blockedTime.calendarSync.reasons") ?? {}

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
          { label: t("help.availability.blockedTime.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
            />
          </svg>
        }
        title={t("help.availability.blockedTime.title")}
        description={t("help.availability.blockedTime.lead")}
        readingTime={t("help.availability.blockedTime.readingTime")}
      />

      {/* What Is Blocked Time */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.blockedTime.whatIsBlockedTime.title")}
        </h2>
        <p className="mb-6 text-gray-600">
          {t("help.availability.blockedTime.whatIsBlockedTime.description")}
        </p>

        <div className="rounded-lg border border-gray-200 bg-gray-50 p-5">
          <h3 className="mb-3 font-semibold text-gray-900">
            {t("help.availability.blockedTime.whatIsBlockedTime.useCases.title")}
          </h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(useCases)
              .filter(([key]) => key !== "title")
              .map(([key, value]) => (
                <div key={key} className="flex items-center gap-2">
                  <svg
                    className="h-4 w-4 text-red-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                    />
                  </svg>
                  <span className="text-sm text-gray-700">{value}</span>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* How to Add Blocked Time */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.availability.blockedTime.addingBlockedTime.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.availability.blockedTime.addingBlockedTime.step1.title")}
            description={t("help.availability.blockedTime.addingBlockedTime.step1.description")}
          />
          <StepCard
            stepNumber={2}
            title={t("help.availability.blockedTime.addingBlockedTime.step2.title")}
            description={t("help.availability.blockedTime.addingBlockedTime.step2.description")}
          />
          <StepCard
            stepNumber={3}
            title={t("help.availability.blockedTime.addingBlockedTime.step3.title")}
            description={t("help.availability.blockedTime.addingBlockedTime.step3.description")}
          />
          <StepCard
            stepNumber={4}
            title={t("help.availability.blockedTime.addingBlockedTime.step4.title")}
            description={t("help.availability.blockedTime.addingBlockedTime.step4.description")}
          />
          <StepCard
            stepNumber={5}
            title={t("help.availability.blockedTime.addingBlockedTime.step5.title")}
            description={t("help.availability.blockedTime.addingBlockedTime.step5.description")}
          />
          <StepCard
            stepNumber={6}
            title={t("help.availability.blockedTime.addingBlockedTime.step6.title")}
            description={t("help.availability.blockedTime.addingBlockedTime.step6.description")}
          />
        </div>
      </section>

      {/* Types of Blocked Time */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.blockedTime.types.title")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100">
                <svg
                  className="h-4 w-4 text-red-600"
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
                {t("help.availability.blockedTime.types.fullDay.title")}
              </h3>
            </div>
            <p className="mb-2 text-sm text-gray-600">
              {t("help.availability.blockedTime.types.fullDay.description")}
            </p>
            <p className="text-xs text-gray-500 italic">
              {t("help.availability.blockedTime.types.fullDay.example")}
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
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.availability.blockedTime.types.partialDay.title")}
              </h3>
            </div>
            <p className="mb-2 text-sm text-gray-600">
              {t("help.availability.blockedTime.types.partialDay.description")}
            </p>
            <p className="text-xs text-gray-500 italic">
              {t("help.availability.blockedTime.types.partialDay.example")}
            </p>
          </div>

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
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.availability.blockedTime.types.recurring.title")}
              </h3>
            </div>
            <p className="mb-2 text-sm text-gray-600">
              {t("help.availability.blockedTime.types.recurring.description")}
            </p>
            <p className="text-xs text-gray-500 italic">
              {t("help.availability.blockedTime.types.recurring.example")}
            </p>
          </div>
        </div>
      </section>

      {/* Managing Blocked Time */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.blockedTime.managingBlocks.title")}
        </h2>
        <div className="space-y-2">
          <div className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-3">
            <svg
              className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            <span className="text-sm text-gray-700">
              {t("help.availability.blockedTime.managingBlocks.view")}
            </span>
          </div>
          <div className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-3">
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
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            <span className="text-sm text-gray-700">
              {t("help.availability.blockedTime.managingBlocks.edit")}
            </span>
          </div>
          <div className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-3">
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
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            <span className="text-sm text-gray-700">
              {t("help.availability.blockedTime.managingBlocks.delete")}
            </span>
          </div>
        </div>
        <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
          {t("help.availability.blockedTime.managingBlocks.tip")}
        </Callout>
      </section>

      {/* Calendar Sync vs Blocked Time */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.blockedTime.calendarSync.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.availability.blockedTime.calendarSync.description")}
        </p>
        <div className="space-y-2">
          {Object.values(calendarSyncReasons).map((reason, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-4 w-4 text-[#80018a]"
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
              <span className="text-sm text-gray-700">{reason}</span>
            </div>
          ))}
        </div>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.availability.settingAvailability.title"),
          href: "/help/scheduler/availability/setting-availability",
        }}
        next={{
          title: t("help.availability.timezoneGuide.title"),
          href: "/help/scheduler/availability/timezone-guide",
        }}
      />
    </div>
  )
}
