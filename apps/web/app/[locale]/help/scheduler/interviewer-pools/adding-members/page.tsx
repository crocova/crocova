"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function AddingMembersPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const prerequisites =
    tObj<Record<string, string>>("help.pools.addingMembers.prerequisites.items") ?? {}
  const removingSteps =
    tObj<Record<string, string>>("help.pools.addingMembers.removingMembers.steps") ?? {}
  const requirements =
    tObj<Record<string, string>>("help.pools.addingMembers.memberRequirements.requirements") ?? {}
  const practices =
    tObj<Record<string, string>>("help.pools.addingMembers.bestPractices.practices") ?? {}

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.scheduler"), href: "/help/scheduler" },
          {
            label: t("help.common.navigation.items.interviewerPools"),
            href: "/help/scheduler/interviewer-pools/creating-pools",
          },
          { label: t("help.pools.addingMembers.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
            />
          </svg>
        }
        title={t("help.pools.addingMembers.title")}
        description={t("help.pools.addingMembers.lead")}
        readingTime={t("help.pools.addingMembers.readingTime")}
      />

      {/* Prerequisites */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.addingMembers.prerequisites.title")}
        </h2>
        <div className="space-y-2">
          {Object.values(prerequisites).map((item, i) => (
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

      {/* How to Add Members */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.pools.addingMembers.addingMembers.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.pools.addingMembers.addingMembers.step1.title")}
            description={t("help.pools.addingMembers.addingMembers.step1.description")}
          />

          <StepCard
            stepNumber={2}
            title={t("help.pools.addingMembers.addingMembers.step2.title")}
            description={t("help.pools.addingMembers.addingMembers.step2.description")}
          />

          <StepCard
            stepNumber={3}
            title={t("help.pools.addingMembers.addingMembers.step3.title")}
            description={t("help.pools.addingMembers.addingMembers.step3.description")}
          >
            <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-3">
              {t("help.pools.addingMembers.addingMembers.step3.tip")}
            </Callout>
          </StepCard>

          <StepCard
            stepNumber={4}
            title={t("help.pools.addingMembers.addingMembers.step4.title")}
            description={t("help.pools.addingMembers.addingMembers.step4.description")}
          />
        </div>
      </section>

      {/* Removing Members */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.addingMembers.removingMembers.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.pools.addingMembers.removingMembers.description")}
        </p>
        <ol className="space-y-2">
          {Object.values(removingSteps).map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs font-medium text-gray-600">
                {i + 1}
              </span>
              <span className="text-sm text-gray-700">{step}</span>
            </li>
          ))}
        </ol>
        <Callout variant="note" title={t("help.common.ui.note")} className="mt-4">
          {t("help.pools.addingMembers.removingMembers.note")}
        </Callout>
      </section>

      {/* Member Requirements */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.addingMembers.memberRequirements.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.pools.addingMembers.memberRequirements.description")}
        </p>
        <div className="space-y-2">
          {Object.values(requirements).map((req, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3"
            >
              <svg
                className="h-4 w-4 text-[#80018a]"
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
              <span className="text-sm text-gray-700">{req}</span>
            </div>
          ))}
        </div>
        <Callout variant="warning" title={t("help.common.ui.warning")} className="mt-4">
          {t("help.pools.addingMembers.memberRequirements.warning")}
        </Callout>
      </section>

      {/* Best Practices */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.addingMembers.bestPractices.title")}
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
          title: t("help.pools.creatingPools.title"),
          href: "/help/scheduler/interviewer-pools/creating-pools",
        }}
        next={{
          title: t("help.pools.selectionModes.title"),
          href: "/help/scheduler/interviewer-pools/selection-modes",
        }}
      />
    </div>
  )
}
