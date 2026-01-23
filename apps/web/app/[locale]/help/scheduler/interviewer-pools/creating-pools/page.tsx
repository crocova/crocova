"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  FeatureCard,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslations } from "@/lib/i18n"

export default function CreatingPoolsPage() {
  const t = useTranslations()

  return (
    <div>
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.scheduler"), href: "/help/scheduler" },
          {
            label: t("help.common.navigation.items.interviewerPools"),
            href: "/help/scheduler/interviewer-pools/creating-pools",
          },
          { label: t("help.pools.creatingPools.title") },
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
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
        }
        title={t("help.pools.creatingPools.title")}
        description={t("help.pools.creatingPools.lead")}
        readingTime={t("help.pools.creatingPools.readingTime")}
      />

      {/* What Is an Interviewer Pool */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.creatingPools.whatIsPool.title")}
        </h2>
        <p className="mb-6 text-gray-600">{t("help.pools.creatingPools.whatIsPool.description")}</p>

        {/* Why Pools Matter */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <FeatureCard
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                />
              </svg>
            }
            title="Scalability"
            description="Handle high-volume hiring without bottlenecks"
          />
          <FeatureCard
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
                />
              </svg>
            }
            title="Fairness"
            description="Distribute interview load evenly across the team"
          />
          <FeatureCard
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
            title="Availability"
            description="Always find an available interviewer"
          />
          <FeatureCard
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            }
            title="Flexibility"
            description="Add or remove members without changing templates"
          />
        </div>

        <Callout variant="tip" title={t("help.common.ui.example")}>
          {t("help.pools.creatingPools.whatIsPool.example")}
        </Callout>
      </section>

      {/* Step-by-Step Guide */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.pools.creatingPools.creatingFirstPool.title")}
        </h2>

        <div className="space-y-4">
          <StepCard
            stepNumber={1}
            title={t("help.pools.creatingPools.creatingFirstPool.step1.title")}
            description={t("help.pools.creatingPools.creatingFirstPool.step1.description")}
          />

          <StepCard
            stepNumber={2}
            title={t("help.pools.creatingPools.creatingFirstPool.step2.title")}
            description={t("help.pools.creatingPools.creatingFirstPool.step2.description")}
          />

          <StepCard
            stepNumber={3}
            title={t("help.pools.creatingPools.creatingFirstPool.step3.title")}
            description={t("help.pools.creatingPools.creatingFirstPool.step3.description")}
          >
            <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-3">
              {t("help.pools.creatingPools.creatingFirstPool.step3.tip")}
            </Callout>
          </StepCard>

          <StepCard
            stepNumber={4}
            title={t("help.pools.creatingPools.creatingFirstPool.step4.title")}
            description={t("help.pools.creatingPools.creatingFirstPool.step4.description")}
          >
            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-2 rounded-sm border border-[#80018a]/20 bg-[#80018a]/5 p-3">
                <span className="text-sm text-gray-700">
                  {t("help.pools.creatingPools.creatingFirstPool.step4.modes.roundRobin")}
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3">
                <span className="text-sm text-gray-700">
                  {t("help.pools.creatingPools.creatingFirstPool.step4.modes.random")}
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-sm border border-gray-200 bg-white p-3">
                <span className="text-sm text-gray-700">
                  {t("help.pools.creatingPools.creatingFirstPool.step4.modes.leastBusy")}
                </span>
              </div>
            </div>
          </StepCard>

          <StepCard
            stepNumber={5}
            title={t("help.pools.creatingPools.creatingFirstPool.step5.title")}
            description={t("help.pools.creatingPools.creatingFirstPool.step5.description")}
          />

          <StepCard
            stepNumber={6}
            title={t("help.pools.creatingPools.creatingFirstPool.step6.title")}
            description={t("help.pools.creatingPools.creatingFirstPool.step6.description")}
          />
        </div>
      </section>

      {/* Common Examples */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.creatingPools.commonExamples.title")}
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <h3 className="mb-2 font-medium text-gray-900">
              {t("help.pools.creatingPools.commonExamples.engineering.name")}
            </h3>
            <p className="mb-3 text-sm text-gray-600">
              {t("help.pools.creatingPools.commonExamples.engineering.description")}
            </p>
            <div className="space-y-1 text-xs text-gray-500">
              <p>
                <span className="font-medium">Mode:</span>{" "}
                {t("help.pools.creatingPools.commonExamples.engineering.mode")}
              </p>
              <p>
                <span className="font-medium">Members:</span>{" "}
                {t("help.pools.creatingPools.commonExamples.engineering.members")}
              </p>
            </div>
          </div>

          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <h3 className="mb-2 font-medium text-gray-900">
              {t("help.pools.creatingPools.commonExamples.recruiting.name")}
            </h3>
            <p className="mb-3 text-sm text-gray-600">
              {t("help.pools.creatingPools.commonExamples.recruiting.description")}
            </p>
            <div className="space-y-1 text-xs text-gray-500">
              <p>
                <span className="font-medium">Mode:</span>{" "}
                {t("help.pools.creatingPools.commonExamples.recruiting.mode")}
              </p>
              <p>
                <span className="font-medium">Members:</span>{" "}
                {t("help.pools.creatingPools.commonExamples.recruiting.members")}
              </p>
            </div>
          </div>

          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <h3 className="mb-2 font-medium text-gray-900">
              {t("help.pools.creatingPools.commonExamples.leadership.name")}
            </h3>
            <p className="mb-3 text-sm text-gray-600">
              {t("help.pools.creatingPools.commonExamples.leadership.description")}
            </p>
            <div className="space-y-1 text-xs text-gray-500">
              <p>
                <span className="font-medium">Mode:</span>{" "}
                {t("help.pools.creatingPools.commonExamples.leadership.mode")}
              </p>
              <p>
                <span className="font-medium">Members:</span>{" "}
                {t("help.pools.creatingPools.commonExamples.leadership.members")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation */}
      <NextPrevNavigation
        previous={{
          title: t("help.templates.bestPractices.title"),
          href: "/help/scheduler/interview-templates/best-practices",
        }}
        next={{
          title: t("help.pools.addingMembers.title"),
          href: "/help/scheduler/interviewer-pools/adding-members",
        }}
      />
    </div>
  )
}
