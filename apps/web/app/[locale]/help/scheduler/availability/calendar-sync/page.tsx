"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function CalendarSyncPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const whySyncBenefits =
    tObj<Record<string, string>>("help.availability.calendarSync.whySync.benefits") ?? {}
  const fromCalendarItems =
    tObj<Record<string, string>>("help.availability.calendarSync.whatSyncs.fromCalendar.items") ??
    {}
  const toCalendarItems =
    tObj<Record<string, string>>("help.availability.calendarSync.whatSyncs.toCalendar.items") ?? {}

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
          { label: t("help.availability.calendarSync.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
            />
          </svg>
        }
        title={t("help.availability.calendarSync.title")}
        description={t("help.availability.calendarSync.lead")}
        readingTime={t("help.availability.calendarSync.readingTime")}
      />

      {/* Why Sync */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.calendarSync.whySync.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.availability.calendarSync.whySync.description")}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.values(whySyncBenefits).map((benefit, i) => (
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

      {/* Supported Calendars */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.calendarSync.supportedCalendars.title")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                <svg className="h-6 w-6 text-red-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.5 22h-15A2.5 2.5 0 012 19.5v-15A2.5 2.5 0 014.5 2h15A2.5 2.5 0 0122 4.5v15a2.5 2.5 0 01-2.5 2.5zM9.5 6v12h2V6h-2zm3.5 8v4h2v-4h-2zm-7-4v8h2v-8H6z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.availability.calendarSync.supportedCalendars.google.name")}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.availability.calendarSync.supportedCalendars.google.description")}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                <svg className="h-6 w-6 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M7.88 12.04q0 .45-.11.87-.1.41-.33.74-.22.33-.58.52-.37.2-.87.2t-.85-.2q-.35-.21-.57-.55-.22-.33-.33-.75-.1-.42-.1-.86t.1-.87q.1-.43.34-.76.22-.34.59-.54.36-.2.87-.2t.86.2q.35.21.57.55.22.34.31.77.1.43.1.88zM24 12v9.38q0 .46-.33.8-.33.32-.8.32H7.13q-.46 0-.8-.33-.32-.33-.32-.8V18H1.13q-.46 0-.8-.32-.32-.34-.32-.8V7.13q0-.46.33-.8.33-.32.8-.32h5.88V1.13q0-.46.32-.8.34-.32.8-.32h15.75q.47 0 .8.33.32.33.32.8V12zm-6 8.25V8.13H2.25v9.63L6.25 17l2.25 3.38 2.5-2.63 3.25 2.63 2-2.25.75 2.12zm0-16.38H7.25v4.13h11.88V3.87h-1.13zM21.75 12H18v6.13L21.75 16.5V12z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.availability.calendarSync.supportedCalendars.outlook.name")}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.availability.calendarSync.supportedCalendars.outlook.description")}
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-5 opacity-60">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
                <svg className="h-6 w-6 text-gray-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">
                  {t("help.availability.calendarSync.supportedCalendars.apple.name")}
                </h3>
                <span className="text-xs text-gray-500">Coming soon</span>
              </div>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.availability.calendarSync.supportedCalendars.apple.description")}
            </p>
          </div>
        </div>
      </section>

      {/* Connecting Your Calendar */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.availability.calendarSync.connecting.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.availability.calendarSync.connecting.step1.title")}
            description={t("help.availability.calendarSync.connecting.step1.description")}
          />
          <StepCard
            stepNumber={2}
            title={t("help.availability.calendarSync.connecting.step2.title")}
            description={t("help.availability.calendarSync.connecting.step2.description")}
          />
          <StepCard
            stepNumber={3}
            title={t("help.availability.calendarSync.connecting.step3.title")}
            description={t("help.availability.calendarSync.connecting.step3.description")}
          />
          <StepCard
            stepNumber={4}
            title={t("help.availability.calendarSync.connecting.step4.title")}
            description={t("help.availability.calendarSync.connecting.step4.description")}
          />
          <StepCard
            stepNumber={5}
            title={t("help.availability.calendarSync.connecting.step5.title")}
            description={t("help.availability.calendarSync.connecting.step5.description")}
          />
        </div>
      </section>

      {/* What Gets Synced */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.calendarSync.whatSyncs.title")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-5">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-blue-900">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16l-4-4m0 0l4-4m-4 4h18"
                />
              </svg>
              {t("help.availability.calendarSync.whatSyncs.fromCalendar.title")}
            </h3>
            <div className="space-y-2">
              {Object.values(fromCalendarItems).map((item, i) => (
                <div key={i} className="flex items-center gap-2">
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
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span className="text-sm text-blue-800">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-green-200 bg-green-50 p-5">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-green-900">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
              {t("help.availability.calendarSync.whatSyncs.toCalendar.title")}
            </h3>
            <div className="space-y-2">
              {Object.values(toCalendarItems).map((item, i) => (
                <div key={i} className="flex items-center gap-2">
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
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span className="text-sm text-green-800">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Privacy */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.calendarSync.privacy.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.availability.calendarSync.privacy.description")}
        </p>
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
              {t("help.availability.calendarSync.privacy.access.reads")}
            </span>
          </div>
          <div className="flex items-start gap-3 rounded-sm border border-red-200 bg-red-50 p-3">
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
                d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
              />
            </svg>
            <span className="text-sm text-red-700">
              {t("help.availability.calendarSync.privacy.access.notReads")}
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
              {t("help.availability.calendarSync.privacy.access.writes")}
            </span>
          </div>
        </div>
        <Callout variant="note" title={t("help.common.ui.note")} className="mt-4">
          {t("help.availability.calendarSync.privacy.tip")}
        </Callout>
      </section>

      {/* Troubleshooting */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.availability.calendarSync.troubleshooting.title")}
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
                {t("help.availability.calendarSync.troubleshooting.notSyncing.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.availability.calendarSync.troubleshooting.notSyncing.solution")}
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
                {t("help.availability.calendarSync.troubleshooting.stillAvailable.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.availability.calendarSync.troubleshooting.stillAvailable.solution")}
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
                {t("help.availability.calendarSync.troubleshooting.reconnect.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.availability.calendarSync.troubleshooting.reconnect.solution")}
            </p>
          </div>
        </div>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.availability.timezoneGuide.title"),
          href: "/help/scheduler/availability/timezone-guide",
        }}
        next={{
          title: t("help.booking.selfScheduling.title"),
          href: "/help/scheduler/booking/self-scheduling",
        }}
      />
    </div>
  )
}
