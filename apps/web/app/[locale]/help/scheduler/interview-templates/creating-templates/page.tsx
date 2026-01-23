"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  CardGrid,
  ComparisonTable,
  FeatureCard,
  NextPrevNavigation,
  StepCard,
} from "@/components/help"
import { useTranslations } from "@/lib/i18n"

export default function CreatingTemplatesPage() {
  const t = useTranslations()

  return (
    <div>
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.scheduler"), href: "/help/scheduler" },
          { label: t("help.common.navigation.items.interviewTemplates") },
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
              d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z"
            />
          </svg>
        }
        title={t("help.templates.creatingTemplates.title")}
        description={t("help.templates.creatingTemplates.lead")}
        readingTime={t("help.templates.creatingTemplates.readingTime")}
      />

      {/* What Is an Interview Template */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.creatingTemplates.whatIsTemplate.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.templates.creatingTemplates.whatIsTemplate.description")}
        </p>

        {/* Why Templates Matter */}
        <div className="mb-6">
          <h3 className="mb-3 text-lg font-medium text-gray-900">
            {t("help.templates.creatingTemplates.whatIsTemplate.whyMatters.title")}
          </h3>
          <div className="not-prose grid gap-3 sm:grid-cols-2">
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
                {t("help.templates.creatingTemplates.whatIsTemplate.whyMatters.consistency")}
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
                {t("help.templates.creatingTemplates.whatIsTemplate.whyMatters.efficiency")}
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
                {t("help.templates.creatingTemplates.whatIsTemplate.whyMatters.scalability")}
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
                {t("help.templates.creatingTemplates.whatIsTemplate.whyMatters.accuracy")}
              </span>
            </div>
          </div>
        </div>

        {/* What a Template Defines */}
        <div className="mb-6">
          <h3 className="mb-3 text-lg font-medium text-gray-900">
            {t("help.templates.creatingTemplates.whatIsTemplate.includes.title")}
          </h3>
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#80018a]" />
              {t("help.templates.creatingTemplates.whatIsTemplate.includes.whoConducts")}
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#80018a]" />
              {t("help.templates.creatingTemplates.whatIsTemplate.includes.howLong")}
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#80018a]" />
              {t("help.templates.creatingTemplates.whatIsTemplate.includes.whereTakesPlace")}
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#80018a]" />
              {t("help.templates.creatingTemplates.whatIsTemplate.includes.whenScheduled")}
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#80018a]" />
              {t("help.templates.creatingTemplates.whatIsTemplate.includes.whatNotifications")}
            </li>
          </ul>
        </div>

        <Callout variant="tip" title={t("help.common.ui.tip")}>
          {t("help.templates.creatingTemplates.whatIsTemplate.tip")}
        </Callout>
      </section>

      {/* Step-by-Step Guide */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.templates.creatingTemplates.creatingFirstTemplate.title")}
        </h2>

        <div className="space-y-6">
          {/* Step 1 */}
          <StepCard
            stepNumber={1}
            title={t("help.templates.creatingTemplates.creatingFirstTemplate.step1.title")}
            description={t(
              "help.templates.creatingTemplates.creatingFirstTemplate.step1.description"
            )}
          >
            <p className="mt-2 text-sm text-gray-500">
              {t("help.templates.creatingTemplates.creatingFirstTemplate.step1.tip")}
            </p>
          </StepCard>

          {/* Step 2 */}
          <StepCard
            stepNumber={2}
            title={t("help.templates.creatingTemplates.creatingFirstTemplate.step2.title")}
            description={t(
              "help.templates.creatingTemplates.creatingFirstTemplate.step2.description"
            )}
          >
            <Callout variant="note" title={t("help.common.ui.note")} className="mt-3">
              {t("help.templates.creatingTemplates.creatingFirstTemplate.step2.note")}
            </Callout>
          </StepCard>

          {/* Step 3 */}
          <StepCard
            stepNumber={3}
            title={t("help.templates.creatingTemplates.creatingFirstTemplate.step3.title")}
            description={t(
              "help.templates.creatingTemplates.creatingFirstTemplate.step3.description"
            )}
          >
            <ComparisonTable
              headers={[
                t("help.templates.creatingTemplates.creatingFirstTemplate.step3.headers.field"),
                t(
                  "help.templates.creatingTemplates.creatingFirstTemplate.step3.headers.description"
                ),
                t("help.templates.creatingTemplates.creatingFirstTemplate.step3.headers.example"),
              ]}
              rows={[
                [
                  t("help.templates.creatingTemplates.creatingFirstTemplate.step3.name.field"),
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step3.name.description"
                  ),
                  t("help.templates.creatingTemplates.creatingFirstTemplate.step3.name.example"),
                ],
                [
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step3.templateDescription.field"
                  ),
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step3.templateDescription.description"
                  ),
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step3.templateDescription.example"
                  ),
                ],
                [
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step3.department.field"
                  ),
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step3.department.description"
                  ),
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step3.department.example"
                  ),
                ],
              ]}
              className="mt-4"
            />
            <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
              {t("help.templates.creatingTemplates.creatingFirstTemplate.step3.tip")}
            </Callout>
          </StepCard>

          {/* Step 4 */}
          <StepCard
            stepNumber={4}
            title={t("help.templates.creatingTemplates.creatingFirstTemplate.step4.title")}
            description={t(
              "help.templates.creatingTemplates.creatingFirstTemplate.step4.description"
            )}
          >
            <ul className="mt-3 space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <span className="font-medium text-gray-900">15 min:</span>
                {t(
                  "help.templates.creatingTemplates.creatingFirstTemplate.step4.durations.15min"
                ).replace("15 minutes - ", "")}
              </li>
              <li className="flex items-start gap-2">
                <span className="font-medium text-gray-900">30 min:</span>
                {t(
                  "help.templates.creatingTemplates.creatingFirstTemplate.step4.durations.30min"
                ).replace("30 minutes - ", "")}
              </li>
              <li className="flex items-start gap-2">
                <span className="font-medium text-gray-900">45 min:</span>
                {t(
                  "help.templates.creatingTemplates.creatingFirstTemplate.step4.durations.45min"
                ).replace("45 minutes - ", "")}
              </li>
              <li className="flex items-start gap-2">
                <span className="font-medium text-gray-900">60 min:</span>
                {t(
                  "help.templates.creatingTemplates.creatingFirstTemplate.step4.durations.60min"
                ).replace("60 minutes - ", "")}
              </li>
              <li className="flex items-start gap-2">
                <span className="font-medium text-gray-900">90-120 min:</span>
                {t(
                  "help.templates.creatingTemplates.creatingFirstTemplate.step4.durations.90min"
                ).replace("90 minutes - ", "")}
              </li>
            </ul>
            <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
              {t("help.templates.creatingTemplates.creatingFirstTemplate.step4.tip")}
            </Callout>
          </StepCard>

          {/* Step 5 */}
          <StepCard
            stepNumber={5}
            title={t("help.templates.creatingTemplates.creatingFirstTemplate.step5.title")}
            description={t(
              "help.templates.creatingTemplates.creatingFirstTemplate.step5.description"
            )}
          >
            <ComparisonTable
              headers={[
                t("help.templates.creatingTemplates.creatingFirstTemplate.step5.headers.format"),
                t("help.templates.creatingTemplates.creatingFirstTemplate.step5.headers.useCase"),
                t(
                  "help.templates.creatingTemplates.creatingFirstTemplate.step5.headers.meetingLink"
                ),
              ]}
              rows={[
                [
                  <span key="video" className="flex items-center gap-2">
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
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                    {t(
                      "help.templates.creatingTemplates.creatingFirstTemplate.step5.videoCall.format"
                    )}
                  </span>,
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step5.videoCall.useCase"
                  ),
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step5.videoCall.meetingLink"
                  ),
                ],
                [
                  <span key="phone" className="flex items-center gap-2">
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
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                    {t(
                      "help.templates.creatingTemplates.creatingFirstTemplate.step5.phoneCall.format"
                    )}
                  </span>,
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step5.phoneCall.useCase"
                  ),
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step5.phoneCall.meetingLink"
                  ),
                ],
                [
                  <span key="inperson" className="flex items-center gap-2">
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
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      />
                    </svg>
                    {t(
                      "help.templates.creatingTemplates.creatingFirstTemplate.step5.inPerson.format"
                    )}
                  </span>,
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step5.inPerson.useCase"
                  ),
                  t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step5.inPerson.meetingLink"
                  ),
                ],
              ]}
              className="mt-4"
            />
            <Callout variant="note" title={t("help.common.ui.note")} className="mt-4">
              {t("help.templates.creatingTemplates.creatingFirstTemplate.step5.note")}
            </Callout>
          </StepCard>

          {/* Step 6 */}
          <StepCard
            stepNumber={6}
            title={t("help.templates.creatingTemplates.creatingFirstTemplate.step6.title")}
            description={t(
              "help.templates.creatingTemplates.creatingFirstTemplate.step6.description"
            )}
          >
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-sm border border-gray-200 bg-white p-4">
                <h4 className="mb-2 font-medium text-gray-900">
                  {t("help.templates.creatingTemplates.creatingFirstTemplate.step6.optionA.title")}
                </h4>
                <p className="mb-2 text-sm text-gray-600">
                  {t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step6.optionA.description"
                  )}
                </p>
                <p className="text-xs text-[#80018a]">
                  {t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step6.optionA.bestFor"
                  )}
                </p>
              </div>
              <div className="rounded-sm border border-gray-200 bg-white p-4">
                <h4 className="mb-2 font-medium text-gray-900">
                  {t("help.templates.creatingTemplates.creatingFirstTemplate.step6.optionB.title")}
                </h4>
                <p className="mb-2 text-sm text-gray-600">
                  {t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step6.optionB.description"
                  )}
                </p>
                <p className="text-xs text-[#80018a]">
                  {t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step6.optionB.bestFor"
                  )}
                </p>
              </div>
            </div>
            <Callout variant="warning" title={t("help.common.ui.warning")} className="mt-4">
              {t("help.templates.creatingTemplates.creatingFirstTemplate.step6.warning")}
            </Callout>
          </StepCard>

          {/* Step 7 */}
          <StepCard
            stepNumber={7}
            title={t("help.templates.creatingTemplates.creatingFirstTemplate.step7.title")}
            description={t(
              "help.templates.creatingTemplates.creatingFirstTemplate.step7.description"
            )}
          >
            <div className="mt-4 space-y-3">
              <div className="rounded-sm border border-gray-200 bg-gray-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">
                    {t(
                      "help.templates.creatingTemplates.creatingFirstTemplate.step7.settings.schedulingWindow.label"
                    )}
                  </span>
                  <span className="text-sm text-[#80018a]">
                    {t(
                      "help.templates.creatingTemplates.creatingFirstTemplate.step7.settings.schedulingWindow.recommended"
                    )}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  {t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step7.settings.schedulingWindow.description"
                  )}
                </p>
              </div>
              <div className="rounded-sm border border-gray-200 bg-gray-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">
                    {t(
                      "help.templates.creatingTemplates.creatingFirstTemplate.step7.settings.bufferTime.label"
                    )}
                  </span>
                  <span className="text-sm text-[#80018a]">
                    {t(
                      "help.templates.creatingTemplates.creatingFirstTemplate.step7.settings.bufferTime.recommended"
                    )}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  {t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step7.settings.bufferTime.description"
                  )}
                </p>
              </div>
              <div className="rounded-sm border border-gray-200 bg-gray-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">
                    {t(
                      "help.templates.creatingTemplates.creatingFirstTemplate.step7.settings.allowReschedule.label"
                    )}
                  </span>
                  <span className="text-sm text-[#80018a]">
                    {t(
                      "help.templates.creatingTemplates.creatingFirstTemplate.step7.settings.allowReschedule.recommended"
                    )}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  {t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step7.settings.allowReschedule.description"
                  )}
                </p>
              </div>
            </div>
          </StepCard>

          {/* Step 8 */}
          <StepCard
            stepNumber={8}
            title={t("help.templates.creatingTemplates.creatingFirstTemplate.step8.title")}
            description={t(
              "help.templates.creatingTemplates.creatingFirstTemplate.step8.description"
            )}
          >
            <div className="mt-4">
              <h4 className="mb-2 font-medium text-gray-900">
                {t("help.templates.creatingTemplates.creatingFirstTemplate.step8.nextSteps.title")}
              </h4>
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
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                  {t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step8.nextSteps.useInJourney"
                  )}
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
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                  {t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step8.nextSteps.scheduleManually"
                  )}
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
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                  {t(
                    "help.templates.creatingTemplates.creatingFirstTemplate.step8.nextSteps.createMore"
                  )}
                </li>
              </ul>
            </div>
          </StepCard>
        </div>
      </section>

      {/* Common Template Examples */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.creatingTemplates.commonExamples.title")}
        </h2>
        <p className="mb-6 text-gray-600">
          {t("help.templates.creatingTemplates.commonExamples.description")}
        </p>

        <div className="not-prose grid gap-4 sm:grid-cols-3">
          {/* Phone Screen */}
          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <h3 className="mb-3 font-semibold text-gray-900">
              {t("help.templates.creatingTemplates.commonExamples.phoneScreen.title")}
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.duration")}
                </dt>
                <dd className="text-gray-900">
                  {t("help.templates.creatingTemplates.commonExamples.phoneScreen.duration")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.format")}
                </dt>
                <dd className="text-gray-900">
                  {t("help.templates.creatingTemplates.commonExamples.phoneScreen.format")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.interviewers")}
                </dt>
                <dd className="text-gray-900">
                  {t("help.templates.creatingTemplates.commonExamples.phoneScreen.interviewers")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.buffer")}
                </dt>
                <dd className="text-gray-900">
                  {t("help.templates.creatingTemplates.commonExamples.phoneScreen.buffer")}
                </dd>
              </div>
            </dl>
          </div>

          {/* Technical Interview */}
          <div className="rounded-sm border border-[#80018a]/20 bg-[#80018a]/5 p-4">
            <h3 className="mb-3 font-semibold text-gray-900">
              {t("help.templates.creatingTemplates.commonExamples.technicalInterview.title")}
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.duration")}
                </dt>
                <dd className="text-gray-900">
                  {t("help.templates.creatingTemplates.commonExamples.technicalInterview.duration")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.format")}
                </dt>
                <dd className="text-gray-900">
                  {t("help.templates.creatingTemplates.commonExamples.technicalInterview.format")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.interviewers")}
                </dt>
                <dd className="text-gray-900">
                  {t(
                    "help.templates.creatingTemplates.commonExamples.technicalInterview.interviewers"
                  )}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.buffer")}
                </dt>
                <dd className="text-gray-900">
                  {t("help.templates.creatingTemplates.commonExamples.technicalInterview.buffer")}
                </dd>
              </div>
            </dl>
          </div>

          {/* Hiring Manager */}
          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <h3 className="mb-3 font-semibold text-gray-900">
              {t("help.templates.creatingTemplates.commonExamples.hiringManager.title")}
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.duration")}
                </dt>
                <dd className="text-gray-900">
                  {t("help.templates.creatingTemplates.commonExamples.hiringManager.duration")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.format")}
                </dt>
                <dd className="text-gray-900">
                  {t("help.templates.creatingTemplates.commonExamples.hiringManager.format")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.interviewers")}
                </dt>
                <dd className="text-gray-900">
                  {t("help.templates.creatingTemplates.commonExamples.hiringManager.interviewers")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">
                  {t("help.templates.creatingTemplates.commonExamples.labels.buffer")}
                </dt>
                <dd className="text-gray-900">
                  {t("help.templates.creatingTemplates.commonExamples.hiringManager.buffer")}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Troubleshooting */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.creatingTemplates.troubleshooting.title")}
        </h2>
        <div className="space-y-4">
          <Callout
            variant="warning"
            title={t("help.templates.creatingTemplates.troubleshooting.noAvailability.problem")}
          >
            {t("help.templates.creatingTemplates.troubleshooting.noAvailability.solution")}
          </Callout>
          <Callout
            variant="warning"
            title={t("help.templates.creatingTemplates.troubleshooting.templateNotShowing.problem")}
          >
            {t("help.templates.creatingTemplates.troubleshooting.templateNotShowing.solution")}
          </Callout>
        </div>
      </section>

      {/* Related Guides */}
      <section className="mb-8">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.creatingTemplates.relatedGuides.title")}
        </h2>
        <CardGrid columns={3}>
          <FeatureCard
            icon={
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            }
            title={t("help.templates.creatingTemplates.relatedGuides.templateSettings.title")}
            description={t(
              "help.templates.creatingTemplates.relatedGuides.templateSettings.description"
            )}
            href="/help/scheduler/interview-templates/template-settings"
            linkText={t("help.common.ui.learnMore")}
          />
          <FeatureCard
            icon={
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                />
              </svg>
            }
            title={t("help.templates.creatingTemplates.relatedGuides.variablesGuide.title")}
            description={t(
              "help.templates.creatingTemplates.relatedGuides.variablesGuide.description"
            )}
            href="/help/scheduler/interview-templates/variables-guide"
            linkText={t("help.common.ui.learnMore")}
          />
          <FeatureCard
            icon={
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
            title={t("help.templates.creatingTemplates.relatedGuides.bestPractices.title")}
            description={t(
              "help.templates.creatingTemplates.relatedGuides.bestPractices.description"
            )}
            href="/help/scheduler/interview-templates/best-practices"
            linkText={t("help.common.ui.learnMore")}
          />
        </CardGrid>
      </section>

      {/* Navigation */}
      <NextPrevNavigation
        previous={{
          title: t("help.common.navigation.sections.scheduler"),
          href: "/help/scheduler",
        }}
        next={{
          title: t("help.templates.creatingTemplates.relatedGuides.templateSettings.title"),
          href: "/help/scheduler/interview-templates/template-settings",
        }}
      />
    </div>
  )
}
