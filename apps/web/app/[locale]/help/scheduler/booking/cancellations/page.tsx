"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function CancellationsPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const reasons =
    tObj<Record<string, string>>("help.booking.cancellations.cancellationReasons.reasons") ?? {}
  const whatHappensEvents =
    tObj<Record<string, string>>("help.booking.cancellations.whatHappens.events") ?? {}
  const candidateOptions =
    tObj<Record<string, string>>("help.booking.cancellations.candidateCancellation.options") ?? {}
  const rebookingSteps =
    tObj<Record<string, string>>("help.booking.cancellations.rebooking.steps") ?? {}
  const trackingMetrics =
    tObj<Record<string, string>>("help.booking.cancellations.trackingCancellations.metrics") ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.scheduler"), href: "/help/scheduler" },
          {
            label: t("help.common.navigation.items.booking"),
            href: "/help/scheduler/booking/self-scheduling",
          },
          { label: t("help.booking.cancellations.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        }
        title={t("help.booking.cancellations.title")}
        description={t("help.booking.cancellations.lead")}
        readingTime={t("help.booking.cancellations.readingTime")}
      />

      {/* How to Cancel */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.booking.cancellations.howToCancel.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.booking.cancellations.howToCancel.step1.title")}
            description={t("help.booking.cancellations.howToCancel.step1.description")}
          />
          <StepCard
            stepNumber={2}
            title={t("help.booking.cancellations.howToCancel.step2.title")}
            description={t("help.booking.cancellations.howToCancel.step2.description")}
          />
          <StepCard
            stepNumber={3}
            title={t("help.booking.cancellations.howToCancel.step3.title")}
            description={t("help.booking.cancellations.howToCancel.step3.description")}
          />
          <StepCard
            stepNumber={4}
            title={t("help.booking.cancellations.howToCancel.step4.title")}
            description={t("help.booking.cancellations.howToCancel.step4.description")}
          />
        </div>
      </section>

      {/* Cancellation Reasons */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.cancellations.cancellationReasons.title")}
        </h2>
        <div className="space-y-2">
          {Object.entries(reasons).map(([key, value]) => (
            <div
              key={key}
              className="flex items-center gap-3 rounded-sm border border-gray-200 bg-white p-3"
            >
              <span
                className={`rounded px-2 py-0.5 text-xs font-medium ${
                  key === "candidateWithdrew"
                    ? "bg-blue-100 text-blue-700"
                    : key === "positionFilled"
                      ? "bg-green-100 text-green-700"
                      : key === "interviewerUnavailable"
                        ? "bg-yellow-100 text-yellow-700"
                        : key === "candidateNoShow"
                          ? "bg-red-100 text-red-700"
                          : "bg-gray-100 text-gray-700"
                }`}
              >
                {value.split(" - ")[0]}
              </span>
              <span className="text-sm text-gray-600">{value.split(" - ")[1]}</span>
            </div>
          ))}
        </div>
      </section>

      {/* What Happens After */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.cancellations.whatHappens.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.booking.cancellations.whatHappens.description")}
        </p>
        <div className="space-y-2">
          {Object.values(whatHappensEvents).map((event, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-4 w-4 text-green-500"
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
              <span className="text-sm text-gray-700">{event}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Candidate Cancellation */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.cancellations.candidateCancellation.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.booking.cancellations.candidateCancellation.description")}
        </p>
        <div className="space-y-2">
          {Object.values(candidateOptions).map((option, i) => (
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
              <span className="text-sm text-gray-700">{option}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Rebooking */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.cancellations.rebooking.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.booking.cancellations.rebooking.description")}
        </p>
        <ol className="space-y-2">
          {Object.values(rebookingSteps).map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#80018a] text-xs font-medium text-white">
                {i + 1}
              </span>
              <span className="text-sm text-gray-700">{step}</span>
            </li>
          ))}
        </ol>
        <Callout variant="note" title={t("help.common.ui.note")} className="mt-4">
          {t("help.booking.cancellations.rebooking.note")}
        </Callout>
      </section>

      {/* Tracking Cancellations */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.cancellations.trackingCancellations.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.booking.cancellations.trackingCancellations.description")}
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {Object.values(trackingMetrics).map((metric, i) => (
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
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                <span className="font-medium text-gray-900">{metric.split(" - ")[0]}</span>
              </div>
              <p className="text-sm text-gray-600">{metric.split(" - ")[1]}</p>
            </div>
          ))}
        </div>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.booking.rescheduling.title"),
          href: "/help/scheduler/booking/rescheduling",
        }}
        next={{
          title: t("help.reminders.settingUp.title"),
          href: "/help/scheduler/reminders/setting-up",
        }}
      />
    </div>
  )
}
