"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function CreatingJourneysPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const beforeYouStart =
    tObj<Record<string, string>>("help.journeys.creatingJourneys.beforeYouStart.items") ?? {}
  const statuses =
    tObj<Record<string, { name: string; description: string }>>(
      "help.journeys.creatingJourneys.journeyStatuses.statuses"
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
          { label: t("help.journeys.creatingJourneys.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
          </svg>
        }
        title={t("help.journeys.creatingJourneys.title")}
        description={t("help.journeys.creatingJourneys.lead")}
        readingTime={t("help.journeys.creatingJourneys.readingTime")}
      />

      {/* Before You Start */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.creatingJourneys.beforeYouStart.title")}
        </h2>
        <div className="space-y-2">
          {Object.values(beforeYouStart).map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-5 w-5 text-green-500"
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
              <span className="text-sm text-gray-700">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Step-by-Step Guide */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.journeys.creatingJourneys.creatingFirstJourney.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.journeys.creatingJourneys.creatingFirstJourney.step1.title")}
            description={t("help.journeys.creatingJourneys.creatingFirstJourney.step1.description")}
          />

          <StepCard
            stepNumber={2}
            title={t("help.journeys.creatingJourneys.creatingFirstJourney.step2.title")}
            description={t("help.journeys.creatingJourneys.creatingFirstJourney.step2.description")}
          />

          <StepCard
            stepNumber={3}
            title={t("help.journeys.creatingJourneys.creatingFirstJourney.step3.title")}
            description={t("help.journeys.creatingJourneys.creatingFirstJourney.step3.description")}
          />

          <StepCard
            stepNumber={4}
            title={t("help.journeys.creatingJourneys.creatingFirstJourney.step4.title")}
            description={t("help.journeys.creatingJourneys.creatingFirstJourney.step4.description")}
          >
            <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-3">
              {t("help.journeys.creatingJourneys.creatingFirstJourney.step4.tip")}
            </Callout>
          </StepCard>

          <StepCard
            stepNumber={5}
            title={t("help.journeys.creatingJourneys.creatingFirstJourney.step5.title")}
            description={t("help.journeys.creatingJourneys.creatingFirstJourney.step5.description")}
          >
            <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-3">
              {t("help.journeys.creatingJourneys.creatingFirstJourney.step5.tip")}
            </Callout>
          </StepCard>

          <StepCard
            stepNumber={6}
            title={t("help.journeys.creatingJourneys.creatingFirstJourney.step6.title")}
            description={t("help.journeys.creatingJourneys.creatingFirstJourney.step6.description")}
          />
        </div>
      </section>

      {/* Journey Statuses */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.creatingJourneys.journeyStatuses.title")}
        </h2>

        <div className="space-y-3">
          {Object.entries(statuses).map(([key, status]) => (
            <div
              key={key}
              className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-4"
            >
              <span
                className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                  key === "active"
                    ? "bg-green-100 text-green-800"
                    : key === "draft"
                      ? "bg-gray-100 text-gray-800"
                      : key === "paused"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                }`}
              >
                {status.name}
              </span>
              <span className="text-sm text-gray-600">{status.description}</span>
            </div>
          ))}
        </div>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.journeys.overview.title"),
          href: "/help/journeys/overview",
        }}
        next={{
          title: t("help.journeys.journeySteps.title"),
          href: "/help/journeys/journey-steps",
        }}
      />
    </div>
  )
}
