"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function QuestionGroupsPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const benefits = tObj<Record<string, string>>("help.jobs.questionGroups.overview.benefits") ?? {}
  const questionTypes =
    tObj<
      Record<
        string,
        {
          name: string
          description: string
          example: string
        }
      >
    >("help.jobs.questionGroups.questionTypes.types") ?? {}
  const attachSteps =
    tObj<Record<string, string>>("help.jobs.questionGroups.attachingToJobs.steps") ?? {}
  const practices =
    tObj<Record<string, string>>("help.jobs.questionGroups.bestPractices.practices") ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.jobs"),
            href: "/help/jobs/creating-jobs",
          },
          { label: t("help.jobs.questionGroups.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        }
        title={t("help.jobs.questionGroups.title")}
        description={t("help.jobs.questionGroups.lead")}
        readingTime={t("help.jobs.questionGroups.readingTime")}
      />

      {/* Overview */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.questionGroups.overview.title")}
        </h2>
        <p className="mb-6 text-gray-600">{t("help.jobs.questionGroups.overview.description")}</p>

        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(benefits).map(([key, value]) => (
            <div
              key={key}
              className="flex items-start gap-2 rounded-lg border border-[#80018a]/20 bg-[#80018a]/5 p-4"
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
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <div>
                <span className="font-medium text-gray-900">
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </span>
                <p className="text-sm text-gray-600">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Question Types */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.questionGroups.questionTypes.title")}
        </h2>

        <div className="space-y-3">
          {Object.entries(questionTypes).map(([key, type]) => (
            <div key={key} className="rounded-sm border border-gray-200 bg-white p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700">
                  {type.name}
                </span>
              </div>
              <p className="mb-2 text-sm text-gray-600">{type.description}</p>
              <p className="text-xs text-gray-500">
                <span className="font-medium">Example:</span> {type.example}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Creating Groups */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.jobs.questionGroups.creatingGroups.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.jobs.questionGroups.creatingGroups.step1.title")}
            description={t("help.jobs.questionGroups.creatingGroups.step1.description")}
          />

          <StepCard
            stepNumber={2}
            title={t("help.jobs.questionGroups.creatingGroups.step2.title")}
            description={t("help.jobs.questionGroups.creatingGroups.step2.description")}
          >
            <div className="mt-3 space-y-1">
              <p className="text-xs font-medium text-gray-500">Example names:</p>
              <div className="flex flex-wrap gap-2">
                <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-700">
                  {t("help.jobs.questionGroups.creatingGroups.step2.examples.engineering")}
                </span>
                <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-700">
                  {t("help.jobs.questionGroups.creatingGroups.step2.examples.general")}
                </span>
                <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-700">
                  {t("help.jobs.questionGroups.creatingGroups.step2.examples.remote")}
                </span>
              </div>
            </div>
          </StepCard>

          <StepCard
            stepNumber={3}
            title={t("help.jobs.questionGroups.creatingGroups.step3.title")}
            description={t("help.jobs.questionGroups.creatingGroups.step3.description")}
          >
            <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-3">
              {t("help.jobs.questionGroups.creatingGroups.step3.tip")}
            </Callout>
          </StepCard>

          <StepCard
            stepNumber={4}
            title={t("help.jobs.questionGroups.creatingGroups.step4.title")}
            description={t("help.jobs.questionGroups.creatingGroups.step4.description")}
          >
            <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-3">
              {t("help.jobs.questionGroups.creatingGroups.step4.tip")}
            </Callout>
          </StepCard>
        </div>
      </section>

      {/* Attaching to Jobs */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.questionGroups.attachingToJobs.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.jobs.questionGroups.attachingToJobs.description")}
        </p>

        <ol className="space-y-2">
          {Object.values(attachSteps).map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#80018a] text-xs font-medium text-white">
                {i + 1}
              </span>
              <span className="text-sm text-gray-700">{step}</span>
            </li>
          ))}
        </ol>

        <Callout variant="note" title={t("help.common.ui.note")} className="mt-4">
          {t("help.jobs.questionGroups.attachingToJobs.note")}
        </Callout>
      </section>

      {/* Best Practices */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.questionGroups.bestPractices.title")}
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
          title: t("help.jobs.creatingJobs.title"),
          href: "/help/jobs/creating-jobs",
        }}
        next={{
          title: t("help.jobs.careerPage.title"),
          href: "/help/jobs/career-page",
        }}
      />
    </div>
  )
}
