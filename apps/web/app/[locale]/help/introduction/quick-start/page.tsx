"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslations } from "@/lib/i18n"

export default function QuickStartPage() {
  const t = useTranslations()
  const { locale } = useParams()

  return (
    <div>
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.items.quickStart") },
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
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
        }
        title={t("help.introduction.quickStart.title")}
        description={t("help.introduction.quickStart.lead")}
        readingTime={t("help.introduction.quickStart.readingTime")}
      />

      {/* Prerequisites */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.introduction.quickStart.prerequisites.title")}
        </h2>
        <div className="not-prose rounded-sm border border-gray-200 bg-gray-50 p-4">
          <ul className="space-y-2">
            <li className="flex items-start gap-3">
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
              <span className="text-gray-700">
                {t("help.introduction.quickStart.prerequisites.items.signedUp")}
              </span>
            </li>
            <li className="flex items-start gap-3">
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
              <span className="text-gray-700">
                {t("help.introduction.quickStart.prerequisites.items.verifiedEmail")}
              </span>
            </li>
            <li className="flex items-start gap-3">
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
              <span className="text-gray-700">
                {t("help.introduction.quickStart.prerequisites.items.inviteTeam")}
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Steps */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.introduction.quickStart.steps.title")}
        </h2>

        <div className="space-y-6">
          {/* Step 1 */}
          <StepCard
            stepNumber={1}
            title={t("help.introduction.quickStart.steps.step1.title")}
            description={t("help.introduction.quickStart.steps.step1.description")}
          >
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>{t("help.introduction.quickStart.steps.step1.items.organizationName")}</li>
              <li>{t("help.introduction.quickStart.steps.step1.items.timezone")}</li>
              <li>{t("help.introduction.quickStart.steps.step1.items.workingHours")}</li>
            </ul>
          </StepCard>

          {/* Step 2 */}
          <StepCard
            stepNumber={2}
            title={t("help.introduction.quickStart.steps.step2.title")}
            description={t("help.introduction.quickStart.steps.step2.description")}
          >
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>{t("help.introduction.quickStart.steps.step2.items.goToMembers")}</li>
              <li>{t("help.introduction.quickStart.steps.step2.items.inviteEmail")}</li>
              <li>{t("help.introduction.quickStart.steps.step2.items.assignRoles")}</li>
            </ul>
          </StepCard>

          {/* Step 3 */}
          <StepCard
            stepNumber={3}
            title={t("help.introduction.quickStart.steps.step3.title")}
            description={t("help.introduction.quickStart.steps.step3.description")}
          >
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>{t("help.introduction.quickStart.steps.step3.items.goToTemplates")}</li>
              <li>{t("help.introduction.quickStart.steps.step3.items.createNew")}</li>
              <li>{t("help.introduction.quickStart.steps.step3.items.configure")}</li>
            </ul>
            <div className="mt-4">
              <Link
                href={`/${locale}/help/scheduler/interview-templates/creating-templates`}
                className="inline-flex items-center gap-1 text-sm font-medium text-[#80018a] hover:text-[#6a0172]"
              >
                {t("help.introduction.quickStart.steps.step3.learnMore")}
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>
          </StepCard>

          {/* Step 4 */}
          <StepCard
            stepNumber={4}
            title={t("help.introduction.quickStart.steps.step4.title")}
            description={t("help.introduction.quickStart.steps.step4.description")}
          >
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>{t("help.introduction.quickStart.steps.step4.items.goToProfile")}</li>
              <li>{t("help.introduction.quickStart.steps.step4.items.setHours")}</li>
              <li>{t("help.introduction.quickStart.steps.step4.items.blockTime")}</li>
            </ul>
            <div className="mt-4">
              <Link
                href={`/${locale}/help/scheduler/availability/setting-availability`}
                className="inline-flex items-center gap-1 text-sm font-medium text-[#80018a] hover:text-[#6a0172]"
              >
                {t("help.introduction.quickStart.steps.step4.learnMore")}
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>
          </StepCard>

          {/* Step 5 */}
          <StepCard
            stepNumber={5}
            title={t("help.introduction.quickStart.steps.step5.title")}
            description={t("help.introduction.quickStart.steps.step5.description")}
          >
            <ul className="mt-3 list-disc space-y-1 pl-5">
              <li>{t("help.introduction.quickStart.steps.step5.items.goToJobs")}</li>
              <li>{t("help.introduction.quickStart.steps.step5.items.fillDetails")}</li>
              <li>{t("help.introduction.quickStart.steps.step5.items.publish")}</li>
            </ul>
          </StepCard>
        </div>
      </section>

      {/* What's Next */}
      <section className="mb-8">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.introduction.quickStart.whatNext.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.introduction.quickStart.whatNext.description")}
        </p>
        <div className="not-prose rounded-sm border border-gray-200 bg-white p-4">
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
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
                  d="M9 5l7 7-7 7"
                />
              </svg>
              <span className="text-gray-700">
                {t("help.introduction.quickStart.whatNext.items.scheduling")}
              </span>
            </li>
            <li className="flex items-start gap-3">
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
                  d="M9 5l7 7-7 7"
                />
              </svg>
              <span className="text-gray-700">
                {t("help.introduction.quickStart.whatNext.items.pools")}
              </span>
            </li>
            <li className="flex items-start gap-3">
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
                  d="M9 5l7 7-7 7"
                />
              </svg>
              <span className="text-gray-700">
                {t("help.introduction.quickStart.whatNext.items.journeys")}
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Tip */}
      <Callout variant="tip" title={t("help.introduction.quickStart.tip.label")}>
        {t("help.introduction.quickStart.tip.content")}
      </Callout>

      {/* Navigation */}
      <NextPrevNavigation
        previous={{
          title: t("help.common.navigation.items.welcome"),
          href: "/help",
        }}
        next={{
          title: t("help.common.navigation.items.glossary"),
          href: "/help/introduction/glossary",
        }}
      />
    </div>
  )
}
