"use client"

import { ArticleHeader, Breadcrumbs, NextPrevNavigation, StepCard } from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function JourneyNotificationsPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const notificationTypes =
    tObj<Record<string, { title: string; description: string; useCases: Record<string, string> }>>(
      "help.journeys.notifications.notificationTypes"
    ) ?? {}
  const triggers = tObj<Record<string, string>>("help.journeys.notifications.triggers.events") ?? {}
  const practices =
    tObj<Record<string, string>>("help.journeys.notifications.bestPractices.practices") ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.journeys"),
            href: "/help/journeys/overview",
          },
          { label: t("help.journeys.notifications.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
        }
        title={t("help.journeys.notifications.title")}
        description={t("help.journeys.notifications.lead")}
        readingTime={t("help.journeys.notifications.readingTime")}
      />

      {/* Notification Types */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.notifications.notificationTypes.title")}
        </h2>

        <div className="space-y-4">
          {Object.entries(notificationTypes)
            .filter(([key]) => key !== "title")
            .map(([key, type]) => (
              <div key={key} className="rounded-sm border border-gray-200 bg-white p-4">
                <h3 className="mb-2 font-medium text-gray-900">{type.title}</h3>
                <p className="mb-3 text-sm text-gray-600">{type.description}</p>
                {type.useCases && (
                  <div className="space-y-1">
                    {Object.values(type.useCases).map((useCase, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-gray-500">
                        <svg
                          className="h-3 w-3 text-[#80018a]"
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
                        {useCase}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
        </div>
      </section>

      {/* Triggers */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.notifications.triggers.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.journeys.notifications.triggers.description")}
        </p>

        <div className="grid gap-2 sm:grid-cols-2">
          {Object.values(triggers).map((trigger, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-4 w-4 flex-shrink-0 text-[#80018a]"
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
              <span className="text-sm text-gray-700">{trigger}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Adding Notifications */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.journeys.notifications.configuringNotifications.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.journeys.notifications.configuringNotifications.step1.title")}
            description={t(
              "help.journeys.notifications.configuringNotifications.step1.description"
            )}
          />
          <StepCard
            stepNumber={2}
            title={t("help.journeys.notifications.configuringNotifications.step2.title")}
            description={t(
              "help.journeys.notifications.configuringNotifications.step2.description"
            )}
          />
          <StepCard
            stepNumber={3}
            title={t("help.journeys.notifications.configuringNotifications.step3.title")}
            description={t(
              "help.journeys.notifications.configuringNotifications.step3.description"
            )}
          />
          <StepCard
            stepNumber={4}
            title={t("help.journeys.notifications.configuringNotifications.step4.title")}
            description={t(
              "help.journeys.notifications.configuringNotifications.step4.description"
            )}
          />
        </div>
      </section>

      {/* Best Practices */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.journeys.notifications.bestPractices.title")}
        </h2>
        <div className="space-y-2">
          {Object.values(practices).map((practice, i) => (
            <div
              key={i}
              className="flex items-start gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500"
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
          title: t("help.journeys.journeySteps.title"),
          href: "/help/journeys/journey-steps",
        }}
        next={{
          title: t("help.journeys.managingExecutions.title"),
          href: "/help/journeys/managing-executions",
        }}
      />
    </div>
  )
}
