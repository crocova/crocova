"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  CardGrid,
  ComparisonTable,
  FeatureCard,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslations } from "@/lib/i18n"

const keyFeatures = [
  {
    key: "selfScheduling",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    key: "interviewerPools",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
  },
  {
    key: "calendarSync",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
        />
      </svg>
    ),
  },
  {
    key: "smartReminders",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
        />
      </svg>
    ),
  },
]

const deepDiveLinks = [
  {
    titleKey: "help.scheduler.overview.featureDeepDives.interviewTemplates.title",
    descriptionKey: "help.scheduler.overview.featureDeepDives.interviewTemplates.description",
    href: "/help/scheduler/interview-templates/creating-templates",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z"
        />
      </svg>
    ),
  },
  {
    titleKey: "help.scheduler.overview.featureDeepDives.interviewerPools.title",
    descriptionKey: "help.scheduler.overview.featureDeepDives.interviewerPools.description",
    href: "/help/scheduler/interviewer-pools/creating-pools",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
  },
  {
    titleKey: "help.scheduler.overview.featureDeepDives.availabilitySettings.title",
    descriptionKey: "help.scheduler.overview.featureDeepDives.availabilitySettings.description",
    href: "/help/scheduler/availability/setting-availability",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    titleKey: "help.scheduler.overview.featureDeepDives.candidateBooking.title",
    descriptionKey: "help.scheduler.overview.featureDeepDives.candidateBooking.description",
    href: "/help/scheduler/booking/self-scheduling",
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
        />
      </svg>
    ),
  },
]

export default function SchedulerOverviewPage() {
  const t = useTranslations()
  const { locale } = useParams()

  return (
    <div>
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.smartScheduler") },
        ]}
      />

      {/* Article Header */}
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
        title={t("help.scheduler.overview.title")}
        description={t("help.scheduler.overview.lead")}
        readingTime={t("help.scheduler.overview.readingTime")}
      />

      {/* Key Features */}
      <section className="mb-12">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.scheduler.overview.keyFeatures.title")}
        </h2>
        <CardGrid columns={2}>
          {keyFeatures.map((feature) => (
            <FeatureCard
              key={feature.key}
              icon={feature.icon}
              title={t(`help.scheduler.overview.keyFeatures.${feature.key}.title`)}
              description={t(`help.scheduler.overview.keyFeatures.${feature.key}.description`)}
            />
          ))}
        </CardGrid>
      </section>

      {/* How It Works */}
      <section className="mb-12">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.scheduler.overview.howItWorks.title")}
        </h2>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((step) => (
            <StepCard
              key={step}
              stepNumber={step}
              title={t(`help.scheduler.overview.howItWorks.step${step}.title`)}
              description={t(`help.scheduler.overview.howItWorks.step${step}.description`)}
            />
          ))}
        </div>
      </section>

      {/* Who Uses What */}
      <section className="mb-12">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.scheduler.overview.whoUsesWhat.title")}
        </h2>
        <ComparisonTable
          headers={[
            t("help.scheduler.overview.whoUsesWhat.headers.role"),
            t("help.scheduler.overview.whoUsesWhat.headers.primaryTasks"),
          ]}
          rows={[
            [
              t("help.scheduler.overview.whoUsesWhat.recruiter.role"),
              t("help.scheduler.overview.whoUsesWhat.recruiter.tasks"),
            ],
            [
              t("help.scheduler.overview.whoUsesWhat.interviewer.role"),
              t("help.scheduler.overview.whoUsesWhat.interviewer.tasks"),
            ],
            [
              t("help.scheduler.overview.whoUsesWhat.hiringManager.role"),
              t("help.scheduler.overview.whoUsesWhat.hiringManager.tasks"),
            ],
            [
              t("help.scheduler.overview.whoUsesWhat.admin.role"),
              t("help.scheduler.overview.whoUsesWhat.admin.tasks"),
            ],
            [
              t("help.scheduler.overview.whoUsesWhat.candidate.role"),
              t("help.scheduler.overview.whoUsesWhat.candidate.tasks"),
            ],
          ]}
        />
      </section>

      {/* Benefits */}
      <section className="mb-12">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.scheduler.overview.benefits.title")}
        </h2>
        <div className="not-prose grid gap-4 sm:grid-cols-2">
          <div className="rounded-sm border border-green-200 bg-green-50 p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-sm bg-green-100">
              <svg
                className="h-5 w-5 text-green-600"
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
            <h3 className="mb-1 font-semibold text-green-900">
              {t("help.scheduler.overview.benefits.saveTime.title")}
            </h3>
            <p className="text-sm text-green-800">
              {t("help.scheduler.overview.benefits.saveTime.description")}
            </p>
          </div>
          <div className="rounded-sm border border-blue-200 bg-blue-50 p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-sm bg-blue-100">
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="mb-1 font-semibold text-blue-900">
              {t("help.scheduler.overview.benefits.reduceNoShows.title")}
            </h3>
            <p className="text-sm text-blue-800">
              {t("help.scheduler.overview.benefits.reduceNoShows.description")}
            </p>
          </div>
          <div className="rounded-sm border border-[#80018a]/20 bg-[#80018a]/5 p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-sm bg-[#80018a]/10">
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
                  d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
                />
              </svg>
            </div>
            <h3 className="mb-1 font-semibold text-[#80018a]">
              {t("help.scheduler.overview.benefits.balanceWorkload.title")}
            </h3>
            <p className="text-sm text-[#80018a]/80">
              {t("help.scheduler.overview.benefits.balanceWorkload.description")}
            </p>
          </div>
          <div className="rounded-sm border border-amber-200 bg-amber-50 p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-sm bg-amber-100">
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
                  d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="mb-1 font-semibold text-amber-900">
              {t("help.scheduler.overview.benefits.improveCandidateExperience.title")}
            </h3>
            <p className="text-sm text-amber-800">
              {t("help.scheduler.overview.benefits.improveCandidateExperience.description")}
            </p>
          </div>
        </div>
      </section>

      {/* Getting Started */}
      <section className="mb-12">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.scheduler.overview.gettingStarted.title")}
        </h2>
        <div className="not-prose grid gap-4 sm:grid-cols-2">
          <Link
            href={`/${locale}/help/scheduler/getting-started/your-first-interview`}
            className="group rounded-sm border border-gray-200 bg-white p-6 transition-all hover:border-[#80018a]/30 hover:shadow-md"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-sm bg-[#80018a]/10 text-[#80018a] transition-colors group-hover:bg-[#80018a]/20">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-semibold text-gray-900">
              {t("help.scheduler.overview.gettingStarted.yourFirstInterview.title")}
            </h3>
            <p className="text-sm text-gray-600">
              {t("help.scheduler.overview.gettingStarted.yourFirstInterview.description")}
            </p>
          </Link>
          <Link
            href={`/${locale}/help/scheduler/getting-started/scheduling-basics`}
            className="group rounded-sm border border-gray-200 bg-white p-6 transition-all hover:border-[#80018a]/30 hover:shadow-md"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-sm bg-[#80018a]/10 text-[#80018a] transition-colors group-hover:bg-[#80018a]/20">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            </div>
            <h3 className="mb-2 text-lg font-semibold text-gray-900">
              {t("help.scheduler.overview.gettingStarted.schedulingBasics.title")}
            </h3>
            <p className="text-sm text-gray-600">
              {t("help.scheduler.overview.gettingStarted.schedulingBasics.description")}
            </p>
          </Link>
        </div>
      </section>

      {/* Feature Deep Dives */}
      <section className="mb-12">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.scheduler.overview.featureDeepDives.title")}
        </h2>
        <CardGrid columns={2}>
          {deepDiveLinks.map((link) => (
            <FeatureCard
              key={link.href}
              icon={link.icon}
              title={t(link.titleKey)}
              description={t(link.descriptionKey)}
              href={link.href}
              linkText={t("help.common.ui.learnMore")}
            />
          ))}
        </CardGrid>
      </section>

      {/* Tip */}
      <Callout variant="note" title={t("help.scheduler.overview.tip.title")}>
        {t("help.scheduler.overview.tip.content")}
      </Callout>

      {/* Navigation */}
      <NextPrevNavigation
        previous={{
          title: t("help.common.navigation.items.welcome"),
          href: "/help",
        }}
        next={{
          title: t("help.common.navigation.items.yourFirstInterview"),
          href: "/help/scheduler/getting-started/your-first-interview",
        }}
      />
    </div>
  )
}
