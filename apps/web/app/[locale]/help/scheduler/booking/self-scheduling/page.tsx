"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function SelfSchedulingPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const whatIsBenefits =
    tObj<Record<string, string>>("help.booking.selfScheduling.whatIs.benefits") ?? {}
  const sendingMethods =
    tObj<Record<string, string>>("help.booking.selfScheduling.sendingLinks.methods") ?? {}
  const expiryOptions =
    tObj<Record<string, string>>("help.booking.selfScheduling.linkExpiry.options") ?? {}
  const bestPracticesList =
    tObj<Record<string, string>>("help.booking.selfScheduling.bestPractices.practices") ?? {}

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
          { label: t("help.booking.selfScheduling.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        }
        title={t("help.booking.selfScheduling.title")}
        description={t("help.booking.selfScheduling.lead")}
        readingTime={t("help.booking.selfScheduling.readingTime")}
      />

      {/* What Is Self-Scheduling */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.selfScheduling.whatIs.title")}
        </h2>
        <p className="mb-6 text-gray-600">{t("help.booking.selfScheduling.whatIs.description")}</p>

        <div className="grid gap-3 sm:grid-cols-2">
          {Object.values(whatIsBenefits).map((benefit, i) => (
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

      {/* How It Works */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.booking.selfScheduling.howItWorks.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.booking.selfScheduling.howItWorks.step1.title")}
            description={t("help.booking.selfScheduling.howItWorks.step1.description")}
          />
          <StepCard
            stepNumber={2}
            title={t("help.booking.selfScheduling.howItWorks.step2.title")}
            description={t("help.booking.selfScheduling.howItWorks.step2.description")}
          />
          <StepCard
            stepNumber={3}
            title={t("help.booking.selfScheduling.howItWorks.step3.title")}
            description={t("help.booking.selfScheduling.howItWorks.step3.description")}
          />
          <StepCard
            stepNumber={4}
            title={t("help.booking.selfScheduling.howItWorks.step4.title")}
            description={t("help.booking.selfScheduling.howItWorks.step4.description")}
          />
        </div>
      </section>

      {/* Sending Links */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.selfScheduling.sendingLinks.title")}
        </h2>
        <div className="space-y-2">
          {Object.values(sendingMethods).map((method, i) => (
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
                  d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                />
              </svg>
              <span className="text-sm text-gray-700">{method}</span>
            </div>
          ))}
        </div>
        <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
          {t("help.booking.selfScheduling.sendingLinks.tip")}
        </Callout>
      </section>

      {/* Link Expiry */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.selfScheduling.linkExpiry.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.booking.selfScheduling.linkExpiry.description")}
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {Object.values(expiryOptions).map((option, i) => (
            <div key={i} className="rounded-lg border border-gray-200 bg-white p-4 text-center">
              <span className="text-sm text-gray-700">{option}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Best Practices */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.selfScheduling.bestPractices.title")}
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

      <NextPrevNavigation
        previous={{
          title: t("help.availability.calendarSync.title"),
          href: "/help/scheduler/availability/calendar-sync",
        }}
        next={{
          title: t("help.booking.candidateExperience.title"),
          href: "/help/scheduler/booking/candidate-experience",
        }}
      />
    </div>
  )
}
