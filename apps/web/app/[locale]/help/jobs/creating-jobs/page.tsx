"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  FeatureCard,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function CreatingJobsPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const keyFeatures =
    tObj<Record<string, string>>("help.jobs.creatingJobs.whatIsJob.keyFeatures") ?? {}
  const statuses =
    tObj<
      Record<
        string,
        {
          name: string
          description: string
        }
      >
    >("help.jobs.creatingJobs.jobStatus.statuses") ?? {}
  const practices =
    tObj<Record<string, string>>("help.jobs.creatingJobs.bestPractices.practices") ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.jobs"),
            href: "/help/jobs/creating-jobs",
          },
          { label: t("help.jobs.creatingJobs.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        }
        title={t("help.jobs.creatingJobs.title")}
        description={t("help.jobs.creatingJobs.lead")}
        readingTime={t("help.jobs.creatingJobs.readingTime")}
      />

      {/* What Is a Job Posting */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.creatingJobs.whatIsJob.title")}
        </h2>
        <p className="mb-6 text-gray-600">{t("help.jobs.creatingJobs.whatIsJob.description")}</p>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          {Object.entries(keyFeatures).map(([key, value]) => (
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

      {/* Step-by-Step Guide */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.jobs.creatingJobs.creatingFirstJob.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.jobs.creatingJobs.creatingFirstJob.step1.title")}
            description={t("help.jobs.creatingJobs.creatingFirstJob.step1.description")}
          />

          <StepCard
            stepNumber={2}
            title={t("help.jobs.creatingJobs.creatingFirstJob.step2.title")}
            description={t("help.jobs.creatingJobs.creatingFirstJob.step2.description")}
          />

          <StepCard
            stepNumber={3}
            title={t("help.jobs.creatingJobs.creatingFirstJob.step3.title")}
            description={t("help.jobs.creatingJobs.creatingFirstJob.step3.description")}
          >
            <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-3">
              {t("help.jobs.creatingJobs.creatingFirstJob.step3.tip")}
            </Callout>
          </StepCard>

          <StepCard
            stepNumber={4}
            title={t("help.jobs.creatingJobs.creatingFirstJob.step4.title")}
            description={t("help.jobs.creatingJobs.creatingFirstJob.step4.description")}
          />

          <StepCard
            stepNumber={5}
            title={t("help.jobs.creatingJobs.creatingFirstJob.step5.title")}
            description={t("help.jobs.creatingJobs.creatingFirstJob.step5.description")}
          />

          <StepCard
            stepNumber={6}
            title={t("help.jobs.creatingJobs.creatingFirstJob.step6.title")}
            description={t("help.jobs.creatingJobs.creatingFirstJob.step6.description")}
          />
        </div>
      </section>

      {/* Job Status */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.creatingJobs.jobStatus.title")}
        </h2>
        <p className="mb-4 text-gray-600">{t("help.jobs.creatingJobs.jobStatus.description")}</p>

        <div className="space-y-3">
          {Object.entries(statuses).map(([key, status]) => (
            <div
              key={key}
              className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-4"
            >
              <span
                className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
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

      {/* Best Practices */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.creatingJobs.bestPractices.title")}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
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
          title: t("help.troubleshooting.faq.title"),
          href: "/help/scheduler/troubleshooting/faq",
        }}
        next={{
          title: t("help.jobs.questionGroups.title"),
          href: "/help/jobs/question-groups",
        }}
      />
    </div>
  )
}
