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
import {
  BellIcon,
  CalendarIcon,
  CheckIcon,
  LayersIcon,
  ListIcon,
  MailIcon,
  PlayIcon,
} from "@/components/ui-v3/atoms/icons"
import { useTranslations } from "@/lib/i18n"

export default function YourFirstInterviewPage() {
  const t = useTranslations()

  const whatHappensNextItems = [
    { key: "receivesEmail", Icon: MailIcon },
    { key: "selectsTime", Icon: CalendarIcon },
    { key: "receiveInvitations", Icon: CheckIcon },
    { key: "reminders", Icon: BellIcon },
    { key: "appears", Icon: CalendarIcon },
  ] as const

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.scheduler"), href: "/help/scheduler" },
          { label: t("help.gettingStarted.yourFirstInterview.title") },
        ]}
      />

      <ArticleHeader
        icon={<PlayIcon size="lg" />}
        title={t("help.gettingStarted.yourFirstInterview.title")}
        description={t("help.gettingStarted.yourFirstInterview.lead")}
        readingTime={t("help.gettingStarted.yourFirstInterview.timeValue")}
      />

      <div className="space-y-8">
        {/* Prerequisites Section */}
        <section>
          <h2 className="mb-4 text-xl font-semibold text-gray-900">
            {t("help.gettingStarted.yourFirstInterview.prerequisites.title")}
          </h2>
          <div className="rounded-sm border border-gray-200 bg-gray-50 p-5">
            <ul className="space-y-3">
              {(["account", "calendar", "candidate"] as const).map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                  <span className="text-gray-700">
                    {t(`help.gettingStarted.yourFirstInterview.prerequisites.items.${item}`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Step 1: Check Your Availability */}
        <StepCard
          stepNumber={1}
          title={t("help.gettingStarted.yourFirstInterview.step1.title")}
          description={t("help.gettingStarted.yourFirstInterview.step1.description")}
        >
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-gray-700">
            <li>{t("help.gettingStarted.yourFirstInterview.step1.instructions.navigate")}</li>
            <li>{t("help.gettingStarted.yourFirstInterview.step1.instructions.verify")}</li>
            <li>{t("help.gettingStarted.yourFirstInterview.step1.instructions.edit")}</li>
          </ol>
          <Callout variant="note" title={t("help.common.ui.tip")} className="mt-4">
            {t("help.gettingStarted.yourFirstInterview.step1.tip")}
          </Callout>
        </StepCard>

        {/* Step 2: Create Interview Template */}
        <StepCard
          stepNumber={2}
          title={t("help.gettingStarted.yourFirstInterview.step2.title")}
          description={t("help.gettingStarted.yourFirstInterview.step2.description")}
        >
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-gray-700">
            <li>{t("help.gettingStarted.yourFirstInterview.step2.instructions.goTo")}</li>
            <li>{t("help.gettingStarted.yourFirstInterview.step2.instructions.click")}</li>
            <li>
              {t("help.gettingStarted.yourFirstInterview.step2.instructions.fillIn")}
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                <div className="rounded-sm border border-gray-200 bg-white p-3">
                  <div className="text-sm font-medium text-gray-900">
                    {t("help.gettingStarted.yourFirstInterview.step2.instructions.name")}
                  </div>
                  <div className="text-sm text-gray-600">
                    {t("help.gettingStarted.yourFirstInterview.step2.instructions.nameValue")}
                  </div>
                </div>
                <div className="rounded-sm border border-gray-200 bg-white p-3">
                  <div className="text-sm font-medium text-gray-900">
                    {t("help.gettingStarted.yourFirstInterview.step2.instructions.duration")}
                  </div>
                  <div className="text-sm text-gray-600">
                    {t("help.gettingStarted.yourFirstInterview.step2.instructions.durationValue")}
                  </div>
                </div>
                <div className="rounded-sm border border-gray-200 bg-white p-3">
                  <div className="text-sm font-medium text-gray-900">
                    {t("help.gettingStarted.yourFirstInterview.step2.instructions.format")}
                  </div>
                  <div className="text-sm text-gray-600">
                    {t("help.gettingStarted.yourFirstInterview.step2.instructions.formatValue")}
                  </div>
                </div>
              </div>
            </li>
            <li>
              {t("help.gettingStarted.yourFirstInterview.step2.instructions.selectInterviewer")}
            </li>
            <li>{t("help.gettingStarted.yourFirstInterview.step2.instructions.save")}</li>
          </ol>
        </StepCard>

        {/* Step 3: Find Candidate */}
        <StepCard stepNumber={3} title={t("help.gettingStarted.yourFirstInterview.step3.title")}>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-gray-700">
            <li>{t("help.gettingStarted.yourFirstInterview.step3.instructions.navigate")}</li>
            <li>{t("help.gettingStarted.yourFirstInterview.step3.instructions.click")}</li>
            <li>{t("help.gettingStarted.yourFirstInterview.step3.instructions.view")}</li>
          </ol>
        </StepCard>

        {/* Step 4: Start Scheduling */}
        <StepCard stepNumber={4} title={t("help.gettingStarted.yourFirstInterview.step4.title")}>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-gray-700">
            <li>{t("help.gettingStarted.yourFirstInterview.step4.instructions.clickSchedule")}</li>
            <li>{t("help.gettingStarted.yourFirstInterview.step4.instructions.selectTemplate")}</li>
            <li>
              {t("help.gettingStarted.yourFirstInterview.step4.instructions.chooseSelfScheduling")}
            </li>
          </ol>
        </StepCard>

        {/* Step 5: Configure Options */}
        <StepCard stepNumber={5} title={t("help.gettingStarted.yourFirstInterview.step5.title")}>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-gray-700">
            <li>
              <span className="font-medium text-gray-900">
                {t("help.gettingStarted.yourFirstInterview.step5.instructions.schedulingWindow")}
              </span>{" "}
              {t("help.gettingStarted.yourFirstInterview.step5.instructions.schedulingWindowDesc")}
            </li>
            <li>
              <span className="font-medium text-gray-900">
                {t("help.gettingStarted.yourFirstInterview.step5.instructions.expiration")}
              </span>{" "}
              {t("help.gettingStarted.yourFirstInterview.step5.instructions.expirationDesc")}
            </li>
            <li>{t("help.gettingStarted.yourFirstInterview.step5.instructions.reviewEmail")}</li>
          </ol>
        </StepCard>

        {/* Step 6: Send and Confirm */}
        <StepCard stepNumber={6} title={t("help.gettingStarted.yourFirstInterview.step6.title")}>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-gray-700">
            <li>{t("help.gettingStarted.yourFirstInterview.step6.instructions.clickSend")}</li>
            <li>
              {t("help.gettingStarted.yourFirstInterview.step6.instructions.candidateReceives")}
            </li>
            <li>{t("help.gettingStarted.yourFirstInterview.step6.instructions.confirmation")}</li>
          </ol>
          <Callout
            variant="tip"
            title={t("help.gettingStarted.yourFirstInterview.step6.success")}
            className="mt-4"
          >
            {t("help.gettingStarted.yourFirstInterview.step6.successDescription")}
          </Callout>
        </StepCard>

        {/* What Happens Next Section */}
        <section>
          <h2 className="mb-4 text-xl font-semibold text-gray-900">
            {t("help.gettingStarted.yourFirstInterview.whatHappensNext.title")}
          </h2>
          <div className="space-y-3">
            {whatHappensNextItems.map((item) => (
              <div
                key={item.key}
                className="flex items-start gap-3 rounded-sm border border-gray-200 bg-white p-4"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#80018a]/10 text-[#80018a]">
                  <item.Icon size="sm" />
                </div>
                <div>
                  <span className="font-medium text-gray-900">
                    {t(`help.gettingStarted.yourFirstInterview.whatHappensNext.steps.${item.key}`)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Monitor Status Section */}
        <section>
          <h2 className="mb-4 text-xl font-semibold text-gray-900">
            {t("help.gettingStarted.yourFirstInterview.monitorStatus.title")}
          </h2>
          <p className="mb-4 text-gray-600">
            {t("help.gettingStarted.yourFirstInterview.monitorStatus.description")}
          </p>
          <ComparisonTable
            headers={[
              t("help.gettingStarted.yourFirstInterview.monitorStatus.statuses.header.status"),
              t("help.gettingStarted.yourFirstInterview.monitorStatus.statuses.header.meaning"),
            ]}
            rows={[
              [
                t("help.gettingStarted.yourFirstInterview.monitorStatus.statuses.pending.status"),
                t("help.gettingStarted.yourFirstInterview.monitorStatus.statuses.pending.meaning"),
              ],
              [
                t("help.gettingStarted.yourFirstInterview.monitorStatus.statuses.scheduled.status"),
                t(
                  "help.gettingStarted.yourFirstInterview.monitorStatus.statuses.scheduled.meaning"
                ),
              ],
              [
                t("help.gettingStarted.yourFirstInterview.monitorStatus.statuses.completed.status"),
                t(
                  "help.gettingStarted.yourFirstInterview.monitorStatus.statuses.completed.meaning"
                ),
              ],
              [
                t("help.gettingStarted.yourFirstInterview.monitorStatus.statuses.cancelled.status"),
                t(
                  "help.gettingStarted.yourFirstInterview.monitorStatus.statuses.cancelled.meaning"
                ),
              ],
              [
                t("help.gettingStarted.yourFirstInterview.monitorStatus.statuses.expired.status"),
                t("help.gettingStarted.yourFirstInterview.monitorStatus.statuses.expired.meaning"),
              ],
            ]}
          />
        </section>

        {/* Next Steps Section */}
        <section>
          <h2 className="mb-4 text-xl font-semibold text-gray-900">
            {t("help.gettingStarted.yourFirstInterview.nextSteps.title")}
          </h2>
          <CardGrid columns={2}>
            <FeatureCard
              icon={<ListIcon size="md" />}
              title={t("help.gettingStarted.yourFirstInterview.nextSteps.schedulingBasics.title")}
              description={t(
                "help.gettingStarted.yourFirstInterview.nextSteps.schedulingBasics.description"
              )}
              href="/help/scheduler/getting-started/scheduling-basics"
            />
            <FeatureCard
              icon={<LayersIcon size="md" />}
              title={t(
                "help.gettingStarted.yourFirstInterview.nextSteps.createBetterTemplates.title"
              )}
              description={t(
                "help.gettingStarted.yourFirstInterview.nextSteps.createBetterTemplates.description"
              )}
              href="/help/scheduler/interview-templates/creating-templates"
            />
          </CardGrid>
        </section>
      </div>

      <NextPrevNavigation
        previous={{
          title: t("help.common.navigation.items.overview"),
          href: "/help/scheduler",
        }}
        next={{
          title: t("help.common.navigation.items.schedulingBasics"),
          href: "/help/scheduler/getting-started/scheduling-basics",
        }}
      />
    </div>
  )
}
