"use client"

import { ArticleHeader, Breadcrumbs, Callout, NextPrevNavigation } from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function JourneyStepsPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const steps =
    tObj<Record<string, { title: string; description: string; output: string; bestFor: string }>>(
      "help.journeys.journeySteps.availableSteps"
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
          { label: t("help.journeys.journeySteps.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
            />
          </svg>
        }
        title={t("help.journeys.journeySteps.title")}
        description={t("help.journeys.journeySteps.lead")}
        readingTime={t("help.journeys.journeySteps.readingTime")}
      />

      {/* Available Steps */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.journeySteps.availableSteps.title")}
        </h2>

        <div className="space-y-4">
          {Object.entries(steps)
            .filter(([key]) => key !== "title")
            .map(([key, step]) => (
              <div key={key} className="rounded-sm border border-gray-200 bg-white p-4">
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded bg-[#80018a]/10 px-2 py-1 text-sm font-medium text-[#80018a]">
                    {step.title}
                  </span>
                </div>
                <p className="mb-3 text-gray-600">{step.description}</p>
                <div className="grid gap-2 text-sm sm:grid-cols-2">
                  <div className="rounded bg-gray-50 p-2">
                    <span className="font-medium text-gray-700">Output: </span>
                    <span className="text-gray-600">{step.output}</span>
                  </div>
                  <div className="rounded bg-gray-50 p-2">
                    <span className="font-medium text-gray-700">Best for: </span>
                    <span className="text-gray-600">{step.bestFor}</span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* Configuring Steps */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.journeySteps.configuringSteps.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.journeys.journeySteps.configuringSteps.description")}
        </p>

        <div className="space-y-2">
          <div className="flex items-start gap-2 rounded-sm border border-gray-200 bg-white p-3">
            <svg
              className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#80018a]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-sm text-gray-700">
              {t("help.journeys.journeySteps.configuringSteps.common.name")}
            </span>
          </div>
          <div className="flex items-start gap-2 rounded-sm border border-gray-200 bg-white p-3">
            <svg
              className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#80018a]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-sm text-gray-700">
              {t("help.journeys.journeySteps.configuringSteps.common.timeout")}
            </span>
          </div>
          <div className="flex items-start gap-2 rounded-sm border border-gray-200 bg-white p-3">
            <svg
              className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#80018a]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-sm text-gray-700">
              {t("help.journeys.journeySteps.configuringSteps.common.onSuccess")}
            </span>
          </div>
          <div className="flex items-start gap-2 rounded-sm border border-gray-200 bg-white p-3">
            <svg
              className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#80018a]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-sm text-gray-700">
              {t("help.journeys.journeySteps.configuringSteps.common.onFailure")}
            </span>
          </div>
        </div>
      </section>

      {/* Connecting Steps */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.journeySteps.connecting.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.journeys.journeySteps.connecting.description")}
        </p>

        <Callout variant="tip" title={t("help.common.ui.tip")}>
          {t("help.journeys.journeySteps.connecting.tip")}
        </Callout>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.journeys.creatingJourneys.title"),
          href: "/help/journeys/creating-journeys",
        }}
        next={{
          title: t("help.journeys.notifications.title"),
          href: "/help/journeys/notifications",
        }}
      />
    </div>
  )
}
