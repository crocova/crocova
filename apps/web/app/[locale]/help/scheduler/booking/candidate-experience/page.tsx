"use client"

import { ArticleHeader, Breadcrumbs, NextPrevNavigation, StepCard } from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function CandidateExperiencePage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const whatTheySeeElements =
    tObj<Record<string, string>>("help.booking.candidateExperience.whatTheySee.elements") ?? {}
  const mobileFeatures =
    tObj<Record<string, string>>("help.booking.candidateExperience.mobileExperience.features") ?? {}
  const afterBookingEvents =
    tObj<Record<string, string>>("help.booking.candidateExperience.afterBooking.events") ?? {}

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
          { label: t("help.booking.candidateExperience.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        }
        title={t("help.booking.candidateExperience.title")}
        description={t("help.booking.candidateExperience.lead")}
        readingTime={t("help.booking.candidateExperience.readingTime")}
      />

      {/* The Booking Journey */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.booking.candidateExperience.theJourney.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.booking.candidateExperience.theJourney.step1.title")}
            description={t("help.booking.candidateExperience.theJourney.step1.description")}
          />
          <StepCard
            stepNumber={2}
            title={t("help.booking.candidateExperience.theJourney.step2.title")}
            description={t("help.booking.candidateExperience.theJourney.step2.description")}
          />
          <StepCard
            stepNumber={3}
            title={t("help.booking.candidateExperience.theJourney.step3.title")}
            description={t("help.booking.candidateExperience.theJourney.step3.description")}
          />
          <StepCard
            stepNumber={4}
            title={t("help.booking.candidateExperience.theJourney.step4.title")}
            description={t("help.booking.candidateExperience.theJourney.step4.description")}
          />
        </div>
      </section>

      {/* What Candidates See */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.candidateExperience.whatTheySee.title")}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.values(whatTheySeeElements).map((element, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-sm border border-gray-200 bg-white p-4"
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
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              <span className="text-sm text-gray-700">{element}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Mobile Experience */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.candidateExperience.mobileExperience.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.booking.candidateExperience.mobileExperience.description")}
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {Object.values(mobileFeatures).map((feature, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-4"
            >
              <svg
                className="h-5 w-5 text-blue-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
              </svg>
              <span className="text-sm text-blue-800">{feature}</span>
            </div>
          ))}
        </div>
      </section>

      {/* After Booking */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.candidateExperience.afterBooking.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.booking.candidateExperience.afterBooking.description")}
        </p>
        <div className="space-y-2">
          {Object.values(afterBookingEvents).map((event, i) => (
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

      {/* Troubleshooting */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.candidateExperience.troubleshooting.title")}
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
                {t("help.booking.candidateExperience.troubleshooting.noSlots.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.booking.candidateExperience.troubleshooting.noSlots.solution")}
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
                {t("help.booking.candidateExperience.troubleshooting.wrongTimezone.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.booking.candidateExperience.troubleshooting.wrongTimezone.solution")}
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
                {t("help.booking.candidateExperience.troubleshooting.linkExpired.problem")}
              </span>
            </div>
            <p className="ml-7 text-sm text-amber-700">
              {t("help.booking.candidateExperience.troubleshooting.linkExpired.solution")}
            </p>
          </div>
        </div>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.booking.selfScheduling.title"),
          href: "/help/scheduler/booking/self-scheduling",
        }}
        next={{
          title: t("help.booking.rescheduling.title"),
          href: "/help/scheduler/booking/rescheduling",
        }}
      />
    </div>
  )
}
