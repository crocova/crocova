"use client"

import { ArticleHeader, Breadcrumbs, NextPrevNavigation, StepCard } from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function ReschedulingPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const candidateSteps =
    tObj<Record<string, string>>("help.booking.rescheduling.candidateReschedule.steps") ?? {}
  const notificationActions =
    tObj<Record<string, string>>("help.booking.rescheduling.notifications.actions") ?? {}
  const bestPracticesList =
    tObj<Record<string, string>>("help.booking.rescheduling.bestPractices.practices") ?? {}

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
          { label: t("help.booking.rescheduling.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        }
        title={t("help.booking.rescheduling.title")}
        description={t("help.booking.rescheduling.lead")}
        readingTime={t("help.booking.rescheduling.readingTime")}
      />

      {/* Who Can Reschedule */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.rescheduling.whoCanReschedule.title")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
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
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.booking.rescheduling.whoCanReschedule.parties.candidate.title")}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.booking.rescheduling.whoCanReschedule.parties.candidate.description")}
            </p>
          </div>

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
                    d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.booking.rescheduling.whoCanReschedule.parties.recruiter.title")}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.booking.rescheduling.whoCanReschedule.parties.recruiter.description")}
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
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900">
                {t("help.booking.rescheduling.whoCanReschedule.parties.interviewer.title")}
              </h3>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.booking.rescheduling.whoCanReschedule.parties.interviewer.description")}
            </p>
          </div>
        </div>
      </section>

      {/* Recruiter-Initiated Reschedule */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.booking.rescheduling.recruiterReschedule.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.booking.rescheduling.recruiterReschedule.step1.title")}
            description={t("help.booking.rescheduling.recruiterReschedule.step1.description")}
          />
          <StepCard
            stepNumber={2}
            title={t("help.booking.rescheduling.recruiterReschedule.step2.title")}
            description={t("help.booking.rescheduling.recruiterReschedule.step2.description")}
          />
          <StepCard
            stepNumber={3}
            title={t("help.booking.rescheduling.recruiterReschedule.step3.title")}
            description={t("help.booking.rescheduling.recruiterReschedule.step3.description")}
          />
          <StepCard
            stepNumber={4}
            title={t("help.booking.rescheduling.recruiterReschedule.step4.title")}
            description={t("help.booking.rescheduling.recruiterReschedule.step4.description")}
          />
        </div>
      </section>

      {/* Candidate-Initiated Reschedule */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.rescheduling.candidateReschedule.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.booking.rescheduling.candidateReschedule.description")}
        </p>

        <ol className="mb-6 space-y-2">
          {Object.values(candidateSteps).map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#80018a] text-xs font-medium text-white">
                {i + 1}
              </span>
              <span className="text-sm text-gray-700">{step}</span>
            </li>
          ))}
        </ol>

        <div className="rounded-lg border border-gray-200 bg-gray-50 p-5">
          <h3 className="mb-3 font-semibold text-gray-900">
            {t("help.booking.rescheduling.candidateReschedule.policies.title")}
          </h3>
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <span className="rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                Unlimited
              </span>
              <span className="text-sm text-gray-600">
                {
                  t("help.booking.rescheduling.candidateReschedule.policies.unlimited").split(
                    " - "
                  )[1]
                }
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="rounded bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700">
                Limited
              </span>
              <span className="text-sm text-gray-600">
                {
                  t("help.booking.rescheduling.candidateReschedule.policies.limited").split(
                    " - "
                  )[1]
                }
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                Disabled
              </span>
              <span className="text-sm text-gray-600">
                {
                  t("help.booking.rescheduling.candidateReschedule.policies.disabled").split(
                    " - "
                  )[1]
                }
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.rescheduling.notifications.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.booking.rescheduling.notifications.description")}
        </p>
        <div className="space-y-2">
          {Object.values(notificationActions).map((action, i) => (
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
              <span className="text-sm text-gray-700">{action}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Best Practices */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.booking.rescheduling.bestPractices.title")}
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
          title: t("help.booking.candidateExperience.title"),
          href: "/help/scheduler/booking/candidate-experience",
        }}
        next={{
          title: t("help.booking.cancellations.title"),
          href: "/help/scheduler/booking/cancellations",
        }}
      />
    </div>
  )
}
