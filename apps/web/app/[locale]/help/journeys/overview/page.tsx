"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  FeatureCard,
  NextPrevNavigation,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function JourneyOverviewPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const benefits =
    tObj<Record<string, string>>("help.journeys.overview.whatIsJourney.benefits") ?? {}
  const components =
    tObj<Record<string, { title: string; description: string }>>(
      "help.journeys.overview.components"
    ) ?? {}
  const useCases =
    tObj<Record<string, { title: string; description: string }>>(
      "help.journeys.overview.useCases.cases"
    ) ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.journeys"),
            href: "/help/journeys/overview",
          },
          { label: t("help.journeys.overview.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
            />
          </svg>
        }
        title={t("help.journeys.overview.title")}
        description={t("help.journeys.overview.lead")}
        readingTime={t("help.journeys.overview.readingTime")}
      />

      {/* What Is a Journey */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.overview.whatIsJourney.title")}
        </h2>
        <p className="mb-6 text-gray-600">
          {t("help.journeys.overview.whatIsJourney.description")}
        </p>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          {Object.entries(benefits).map(([key, value]) => (
            <FeatureCard
              key={key}
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              }
              title={key.charAt(0).toUpperCase() + key.slice(1)}
              description={value}
            />
          ))}
        </div>
      </section>

      {/* Journey Components */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.overview.components.title")}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(components)
            .filter(([key]) => key !== "title")
            .map(([key, component]) => (
              <div key={key} className="rounded-sm border border-gray-200 bg-white p-4">
                <h3 className="mb-2 font-medium text-gray-900">{component.title}</h3>
                <p className="text-sm text-gray-600">{component.description}</p>
              </div>
            ))}
        </div>
      </section>

      {/* Use Cases */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.overview.useCases.title")}
        </h2>

        <div className="space-y-3">
          {Object.entries(useCases).map(([key, useCase]) => (
            <div
              key={key}
              className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-4"
            >
              <svg
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              <div>
                <h3 className="font-medium text-gray-900">{useCase.title}</h3>
                <p className="text-sm text-gray-600">{useCase.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Callout variant="tip" title={t("help.common.ui.gettingStarted")}>
        Start with a simple journey that has just 2-3 steps. You can add more complexity as you
        learn how candidates flow through the system.
      </Callout>

      <NextPrevNavigation
        previous={{
          title: t("help.jobs.managingApplications.title"),
          href: "/help/jobs/managing-applications",
        }}
        next={{
          title: t("help.journeys.creatingJourneys.title"),
          href: "/help/journeys/creating-journeys",
        }}
      />
    </div>
  )
}
