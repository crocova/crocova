"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function CareerPagePage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const features = tObj<Record<string, string>>("help.jobs.careerPage.overview.features") ?? {}
  const sharingMethods = tObj<Record<string, string>>("help.jobs.careerPage.sharing.methods") ?? {}
  const customDomainSteps =
    tObj<Record<string, string>>("help.jobs.careerPage.customDomain.steps") ?? {}
  const seoTips = tObj<Record<string, string>>("help.jobs.careerPage.seo.tips") ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          {
            label: t("help.common.navigation.sections.jobs"),
            href: "/help/jobs/creating-jobs",
          },
          { label: t("help.jobs.careerPage.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
            />
          </svg>
        }
        title={t("help.jobs.careerPage.title")}
        description={t("help.jobs.careerPage.lead")}
        readingTime={t("help.jobs.careerPage.readingTime")}
      />

      {/* Overview */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.careerPage.overview.title")}
        </h2>
        <p className="mb-6 text-gray-600">{t("help.jobs.careerPage.overview.description")}</p>

        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(features).map(([key, value]) => (
            <div
              key={key}
              className="flex items-center gap-3 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-5 w-5 flex-shrink-0 text-[#80018a]"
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
              <span className="text-sm text-gray-700">{value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Setup */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.jobs.careerPage.setup.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.jobs.careerPage.setup.step1.title")}
            description={t("help.jobs.careerPage.setup.step1.description")}
          />

          <StepCard
            stepNumber={2}
            title={t("help.jobs.careerPage.setup.step2.title")}
            description={t("help.jobs.careerPage.setup.step2.description")}
          >
            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-2 rounded-sm border border-gray-200 bg-gray-50 p-2 text-xs text-gray-600">
                <span className="font-medium">Logo:</span>
                {t("help.jobs.careerPage.setup.step2.options.logo")}
              </div>
              <div className="flex items-center gap-2 rounded-sm border border-gray-200 bg-gray-50 p-2 text-xs text-gray-600">
                <span className="font-medium">Color:</span>
                {t("help.jobs.careerPage.setup.step2.options.primaryColor")}
              </div>
              <div className="flex items-center gap-2 rounded-sm border border-gray-200 bg-gray-50 p-2 text-xs text-gray-600">
                <span className="font-medium">Header:</span>
                {t("help.jobs.careerPage.setup.step2.options.headerImage")}
              </div>
            </div>
          </StepCard>

          <StepCard
            stepNumber={3}
            title={t("help.jobs.careerPage.setup.step3.title")}
            description={t("help.jobs.careerPage.setup.step3.description")}
          />

          <StepCard
            stepNumber={4}
            title={t("help.jobs.careerPage.setup.step4.title")}
            description={t("help.jobs.careerPage.setup.step4.description")}
          />
        </div>
      </section>

      {/* Sharing */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.careerPage.sharing.title")}
        </h2>
        <p className="mb-4 text-gray-600">{t("help.jobs.careerPage.sharing.description")}</p>

        <div className="grid gap-3 sm:grid-cols-2">
          {Object.entries(sharingMethods).map(([key, value]) => (
            <div
              key={key}
              className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                />
              </svg>
              <div>
                <span className="text-sm font-medium text-gray-900">
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </span>
                <p className="text-xs text-gray-600">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Custom Domain */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.careerPage.customDomain.title")}
        </h2>
        <p className="mb-4 text-gray-600">{t("help.jobs.careerPage.customDomain.description")}</p>

        <ol className="space-y-2">
          {Object.values(customDomainSteps).map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs font-medium text-gray-600">
                {i + 1}
              </span>
              <span className="text-sm text-gray-700">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* SEO */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.jobs.careerPage.seo.title")}
        </h2>
        <p className="mb-4 text-gray-600">{t("help.jobs.careerPage.seo.description")}</p>

        <div className="space-y-2">
          {Object.values(seoTips).map((tip, i) => (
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
              <span className="text-sm text-gray-700">{tip}</span>
            </div>
          ))}
        </div>

        <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
          Use structured data (JSON-LD) on your job pages for better search engine visibility.
          Crocova automatically generates this for you.
        </Callout>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.jobs.questionGroups.title"),
          href: "/help/jobs/question-groups",
        }}
        next={{
          title: t("help.jobs.managingApplications.title"),
          href: "/help/jobs/managing-applications",
        }}
      />
    </div>
  )
}
