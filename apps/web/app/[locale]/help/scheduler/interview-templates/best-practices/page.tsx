"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  ComparisonTable,
  NextPrevNavigation,
} from "@/components/help"
import { useTranslations } from "@/lib/i18n"

export default function BestPracticesPage() {
  const t = useTranslations()

  return (
    <div>
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.scheduler"), href: "/help/scheduler" },
          {
            label: t("help.common.navigation.items.interviewTemplates"),
            href: "/help/scheduler/interview-templates/creating-templates",
          },
          { label: t("help.templates.bestPractices.title") },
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
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        }
        title={t("help.templates.bestPractices.title")}
        description={t("help.templates.bestPractices.lead")}
        readingTime={t("help.templates.bestPractices.readingTime")}
      />

      {/* Naming Conventions */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.bestPractices.namingConventions.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.templates.bestPractices.namingConventions.description")}
        </p>

        {/* Recommended Pattern */}
        <div className="mb-6 rounded-sm border border-[#80018a]/20 bg-[#80018a]/5 p-5">
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            {t("help.templates.bestPractices.namingConventions.pattern.title")}
          </h3>
          <code className="mb-3 block rounded-sm bg-white px-4 py-2 font-mono text-lg text-[#80018a]">
            {t("help.templates.bestPractices.namingConventions.pattern.format")}
          </code>
          <div className="mt-3 space-y-2">
            <p className="text-sm font-medium text-gray-700">Examples:</p>
            <ul className="space-y-1 text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-green-500"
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
                {t("help.templates.bestPractices.namingConventions.pattern.examples.1")}
              </li>
              <li className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-green-500"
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
                {t("help.templates.bestPractices.namingConventions.pattern.examples.2")}
              </li>
              <li className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 text-green-500"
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
                {t("help.templates.bestPractices.namingConventions.pattern.examples.3")}
              </li>
            </ul>
          </div>
        </div>

        {/* Naming Tips */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-4">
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
            <span className="text-sm text-gray-700">
              {t("help.templates.bestPractices.namingConventions.tips.1")}
            </span>
          </div>
          <div className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-4">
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
            <span className="text-sm text-gray-700">
              {t("help.templates.bestPractices.namingConventions.tips.2")}
            </span>
          </div>
          <div className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-4">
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
            <span className="text-sm text-gray-700">
              {t("help.templates.bestPractices.namingConventions.tips.3")}
            </span>
          </div>
          <div className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-4">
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
            <span className="text-sm text-gray-700">
              {t("help.templates.bestPractices.namingConventions.tips.4")}
            </span>
          </div>
        </div>
      </section>

      {/* Template Organization */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.bestPractices.templateOrganization.title")}
        </h2>
        <p className="mb-6 text-gray-600">
          {t("help.templates.bestPractices.templateOrganization.description")}
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* By Department */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t("help.templates.bestPractices.templateOrganization.byDepartment.title")}
            </h3>
            <p className="mb-3 text-sm text-gray-600">
              {t("help.templates.bestPractices.templateOrganization.byDepartment.description")}
            </p>
            <p className="text-xs text-[#80018a]">
              {t("help.templates.bestPractices.templateOrganization.byDepartment.example")}
            </p>
          </div>

          {/* By Stage */}
          <div className="rounded-sm border border-[#80018a]/20 bg-[#80018a]/5 p-5">
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t("help.templates.bestPractices.templateOrganization.byStage.title")}
            </h3>
            <p className="mb-3 text-sm text-gray-600">
              {t("help.templates.bestPractices.templateOrganization.byStage.description")}
            </p>
            <ul className="space-y-1 text-xs text-gray-600">
              <li>1. {t("help.templates.bestPractices.templateOrganization.byStage.stages.1")}</li>
              <li>2. {t("help.templates.bestPractices.templateOrganization.byStage.stages.2")}</li>
              <li>3. {t("help.templates.bestPractices.templateOrganization.byStage.stages.3")}</li>
              <li>4. {t("help.templates.bestPractices.templateOrganization.byStage.stages.4")}</li>
            </ul>
          </div>
        </div>

        <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
          {t("help.templates.bestPractices.templateOrganization.standardize.description")}
        </Callout>
      </section>

      {/* Duration Guidelines */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.bestPractices.durationGuidelines.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.templates.bestPractices.durationGuidelines.description")}
        </p>

        <ComparisonTable
          headers={["Interview Type", "Duration", "Why"]}
          rows={[
            [
              t("help.templates.bestPractices.durationGuidelines.recommendations.phoneScreen.type"),
              t(
                "help.templates.bestPractices.durationGuidelines.recommendations.phoneScreen.duration"
              ),
              t("help.templates.bestPractices.durationGuidelines.recommendations.phoneScreen.why"),
            ],
            [
              t("help.templates.bestPractices.durationGuidelines.recommendations.technical.type"),
              t(
                "help.templates.bestPractices.durationGuidelines.recommendations.technical.duration"
              ),
              t("help.templates.bestPractices.durationGuidelines.recommendations.technical.why"),
            ],
            [
              t("help.templates.bestPractices.durationGuidelines.recommendations.behavioral.type"),
              t(
                "help.templates.bestPractices.durationGuidelines.recommendations.behavioral.duration"
              ),
              t("help.templates.bestPractices.durationGuidelines.recommendations.behavioral.why"),
            ],
            [
              t(
                "help.templates.bestPractices.durationGuidelines.recommendations.hiringManager.type"
              ),
              t(
                "help.templates.bestPractices.durationGuidelines.recommendations.hiringManager.duration"
              ),
              t(
                "help.templates.bestPractices.durationGuidelines.recommendations.hiringManager.why"
              ),
            ],
            [
              t("help.templates.bestPractices.durationGuidelines.recommendations.panel.type"),
              t("help.templates.bestPractices.durationGuidelines.recommendations.panel.duration"),
              t("help.templates.bestPractices.durationGuidelines.recommendations.panel.why"),
            ],
          ]}
        />

        <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
          {t("help.templates.bestPractices.durationGuidelines.tip")}
        </Callout>
      </section>

      {/* Interviewer Assignment Tips */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.bestPractices.interviewerAssignment.title")}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* When to Use Pools */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <h3 className="mb-3 text-lg font-medium text-gray-900">
              {t("help.templates.bestPractices.interviewerAssignment.pools.title")}
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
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
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {t("help.templates.bestPractices.interviewerAssignment.pools.reasons.1")}
              </li>
              <li className="flex items-start gap-2">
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
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {t("help.templates.bestPractices.interviewerAssignment.pools.reasons.2")}
              </li>
              <li className="flex items-start gap-2">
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
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {t("help.templates.bestPractices.interviewerAssignment.pools.reasons.3")}
              </li>
              <li className="flex items-start gap-2">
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
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {t("help.templates.bestPractices.interviewerAssignment.pools.reasons.4")}
              </li>
            </ul>
          </div>

          {/* When to Use Specific Interviewers */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <h3 className="mb-3 text-lg font-medium text-gray-900">
              {t("help.templates.bestPractices.interviewerAssignment.specific.title")}
            </h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <svg
                  className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-500"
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
                {t("help.templates.bestPractices.interviewerAssignment.specific.reasons.1")}
              </li>
              <li className="flex items-start gap-2">
                <svg
                  className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-500"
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
                {t("help.templates.bestPractices.interviewerAssignment.specific.reasons.2")}
              </li>
              <li className="flex items-start gap-2">
                <svg
                  className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-500"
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
                {t("help.templates.bestPractices.interviewerAssignment.specific.reasons.3")}
              </li>
              <li className="flex items-start gap-2">
                <svg
                  className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-500"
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
                {t("help.templates.bestPractices.interviewerAssignment.specific.reasons.4")}
              </li>
            </ul>
          </div>
        </div>

        <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
          {t("help.templates.bestPractices.interviewerAssignment.mixed.description")}
        </Callout>
      </section>

      {/* Candidate Experience */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.bestPractices.candidateExperience.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.templates.bestPractices.candidateExperience.description")}
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <h3 className="mb-1 font-medium text-gray-900">
              {t("help.templates.bestPractices.candidateExperience.tips.clearInstructions.title")}
            </h3>
            <p className="text-sm text-gray-600">
              {t(
                "help.templates.bestPractices.candidateExperience.tips.clearInstructions.description"
              )}
            </p>
          </div>
          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <h3 className="mb-1 font-medium text-gray-900">
              {t("help.templates.bestPractices.candidateExperience.tips.appropriateDuration.title")}
            </h3>
            <p className="text-sm text-gray-600">
              {t(
                "help.templates.bestPractices.candidateExperience.tips.appropriateDuration.description"
              )}
            </p>
          </div>
          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <h3 className="mb-1 font-medium text-gray-900">
              {t("help.templates.bestPractices.candidateExperience.tips.flexibleScheduling.title")}
            </h3>
            <p className="text-sm text-gray-600">
              {t(
                "help.templates.bestPractices.candidateExperience.tips.flexibleScheduling.description"
              )}
            </p>
          </div>
          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <h3 className="mb-1 font-medium text-gray-900">
              {t("help.templates.bestPractices.candidateExperience.tips.allowReschedule.title")}
            </h3>
            <p className="text-sm text-gray-600">
              {t(
                "help.templates.bestPractices.candidateExperience.tips.allowReschedule.description"
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Common Mistakes to Avoid */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.bestPractices.commonMistakes.title")}
        </h2>

        <div className="space-y-4">
          <div className="rounded-sm border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
              <div>
                <h3 className="font-medium text-red-800">
                  {t(
                    "help.templates.bestPractices.commonMistakes.mistakes.tooManyTemplates.mistake"
                  )}
                </h3>
                <p className="mt-1 text-sm text-red-700">
                  <span className="font-medium">Solution:</span>{" "}
                  {t(
                    "help.templates.bestPractices.commonMistakes.mistakes.tooManyTemplates.solution"
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-sm border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
              <div>
                <h3 className="font-medium text-red-800">
                  {t("help.templates.bestPractices.commonMistakes.mistakes.noBuffer.mistake")}
                </h3>
                <p className="mt-1 text-sm text-red-700">
                  <span className="font-medium">Solution:</span>{" "}
                  {t("help.templates.bestPractices.commonMistakes.mistakes.noBuffer.solution")}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-sm border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
              <div>
                <h3 className="font-medium text-red-800">
                  {t("help.templates.bestPractices.commonMistakes.mistakes.tooRestrictive.mistake")}
                </h3>
                <p className="mt-1 text-sm text-red-700">
                  <span className="font-medium">Solution:</span>{" "}
                  {t(
                    "help.templates.bestPractices.commonMistakes.mistakes.tooRestrictive.solution"
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-sm border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
              <div>
                <h3 className="font-medium text-red-800">
                  {t("help.templates.bestPractices.commonMistakes.mistakes.genericNames.mistake")}
                </h3>
                <p className="mt-1 text-sm text-red-700">
                  <span className="font-medium">Solution:</span>{" "}
                  {t("help.templates.bestPractices.commonMistakes.mistakes.genericNames.solution")}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-sm border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
              <div>
                <h3 className="font-medium text-red-800">
                  {t(
                    "help.templates.bestPractices.commonMistakes.mistakes.forgettingReminders.mistake"
                  )}
                </h3>
                <p className="mt-1 text-sm text-red-700">
                  <span className="font-medium">Solution:</span>{" "}
                  {t(
                    "help.templates.bestPractices.commonMistakes.mistakes.forgettingReminders.solution"
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* New Template Checklist */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.bestPractices.checklistNewTemplate.title")}
        </h2>

        <div className="rounded-sm border border-[#80018a]/20 bg-[#80018a]/5 p-5">
          <ul className="space-y-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <li key={num} className="flex items-start gap-3">
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-sm bg-[#80018a] text-xs font-medium text-white">
                  {num}
                </span>
                <span className="text-sm text-gray-700">
                  {t(`help.templates.bestPractices.checklistNewTemplate.items.${num}`)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Navigation */}
      <NextPrevNavigation
        previous={{
          title: t("help.templates.variablesGuide.title"),
          href: "/help/scheduler/interview-templates/variables-guide",
        }}
        next={{
          title: t("help.common.navigation.items.interviewerPools"),
          href: "/help/scheduler/interviewer-pools/creating-pools",
        }}
      />
    </div>
  )
}
