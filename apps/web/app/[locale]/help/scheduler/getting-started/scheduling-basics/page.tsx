"use client"

import Link from "next/link"
import { useParams } from "next/navigation"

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
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  LayersIcon,
  UsersIcon,
} from "@/components/ui-v3/atoms/icons"
import { useTranslations } from "@/lib/i18n"

export default function SchedulingBasicsPage() {
  const t = useTranslations()
  const { locale } = useParams()

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: t("help.common.navigation.items.welcome"), href: "/help" },
          { label: t("help.common.navigation.sections.scheduler"), href: "/help/scheduler" },
          { label: t("help.gettingStarted.schedulingBasics.title") },
        ]}
      />

      <ArticleHeader
        icon={<CalendarIcon size="lg" />}
        title={t("help.gettingStarted.schedulingBasics.title")}
        description={t("help.gettingStarted.schedulingBasics.lead")}
      />

      <div className="space-y-8">
        {/* Step 1: Scheduling Flow */}
        <StepCard
          stepNumber={1}
          title={t("help.gettingStarted.schedulingBasics.schedulingFlow.title")}
          description={t("help.gettingStarted.schedulingBasics.schedulingFlow.description")}
        >
          <p className="mt-3 text-gray-700">
            {t("help.gettingStarted.schedulingBasics.schedulingFlow.flow")}
          </p>
        </StepCard>

        {/* Step 2: Interview Templates */}
        <StepCard
          stepNumber={2}
          title={t("help.gettingStarted.schedulingBasics.interviewTemplates.title")}
          description={t("help.gettingStarted.schedulingBasics.interviewTemplates.description")}
        >
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "duration",
              "format",
              "interviewers",
              "schedulingWindow",
              "bufferTime",
              "meetingDetails",
            ].map((item) => (
              <div key={item} className="rounded-sm border border-gray-200 bg-white p-3">
                <div className="flex items-start gap-2">
                  <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                  <span className="text-sm font-medium text-gray-900">
                    {t(`help.gettingStarted.schedulingBasics.interviewTemplates.items.${item}`)}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
            {t("help.gettingStarted.schedulingBasics.interviewTemplates.tip")}
          </Callout>
          <p className="mt-4">
            <Link
              href={`/${locale}/help/scheduler/interview-templates/creating-templates`}
              className="text-[#80018a] hover:underline"
            >
              {t("help.gettingStarted.schedulingBasics.interviewTemplates.learnMore")}
            </Link>
          </p>
        </StepCard>

        {/* Step 3: Availability */}
        <StepCard
          stepNumber={3}
          title={t("help.gettingStarted.schedulingBasics.availability.title")}
          description={t("help.gettingStarted.schedulingBasics.availability.description")}
        >
          <div className="mt-4 space-y-4">
            {/* Weekly Recurring Card */}
            <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
              <h4 className="font-medium text-gray-900">
                {t("help.gettingStarted.schedulingBasics.availability.weeklyRecurring.title")}
              </h4>
              <p className="mt-1 text-sm text-gray-600">
                {t("help.gettingStarted.schedulingBasics.availability.weeklyRecurring.description")}
              </p>
              <p className="mt-2 text-sm text-gray-500 italic">
                {t("help.gettingStarted.schedulingBasics.availability.weeklyRecurring.example")}
              </p>
            </div>
            {/* Blocked Time Card */}
            <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
              <h4 className="font-medium text-gray-900">
                {t("help.gettingStarted.schedulingBasics.availability.blockedTime.title")}
              </h4>
              <p className="mt-1 text-sm text-gray-600">
                {t("help.gettingStarted.schedulingBasics.availability.blockedTime.description")}
              </p>
              <p className="mt-2 text-sm text-gray-500 italic">
                {t("help.gettingStarted.schedulingBasics.availability.blockedTime.example")}
              </p>
            </div>
            {/* Calendar Events Card */}
            <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
              <h4 className="font-medium text-gray-900">
                {t("help.gettingStarted.schedulingBasics.availability.calendarEvents.title")}
              </h4>
              <p className="mt-1 text-sm text-gray-600">
                {t("help.gettingStarted.schedulingBasics.availability.calendarEvents.description")}
              </p>
            </div>
          </div>
          <p className="mt-4">
            <Link
              href={`/${locale}/help/scheduler/availability/setting-availability`}
              className="text-[#80018a] hover:underline"
            >
              {t("help.gettingStarted.schedulingBasics.availability.learnMore")}
            </Link>
          </p>
        </StepCard>

        {/* Step 4: Interviewer Assignment */}
        <StepCard
          stepNumber={4}
          title={t("help.gettingStarted.schedulingBasics.interviewerAssignment.title")}
          description={t("help.gettingStarted.schedulingBasics.interviewerAssignment.description")}
        >
          <div className="mt-4 space-y-4">
            {/* Specific Interviewer Card */}
            <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-start gap-3">
                <UsersIcon size="sm" className="mt-0.5 flex-shrink-0 text-[#80018a]" />
                <div>
                  <h4 className="font-medium text-gray-900">
                    {t(
                      "help.gettingStarted.schedulingBasics.interviewerAssignment.specificInterviewer.title"
                    )}
                  </h4>
                  <p className="mt-1 text-sm text-gray-600">
                    {t(
                      "help.gettingStarted.schedulingBasics.interviewerAssignment.specificInterviewer.description"
                    )}
                  </p>
                </div>
              </div>
            </div>
            {/* Interviewer Pool Card */}
            <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-start gap-3">
                <UsersIcon size="sm" className="mt-0.5 flex-shrink-0 text-[#80018a]" />
                <div>
                  <h4 className="font-medium text-gray-900">
                    {t(
                      "help.gettingStarted.schedulingBasics.interviewerAssignment.interviewerPool.title"
                    )}
                  </h4>
                  <p className="mt-1 text-sm text-gray-600">
                    {t(
                      "help.gettingStarted.schedulingBasics.interviewerAssignment.interviewerPool.description"
                    )}
                  </p>
                </div>
              </div>
            </div>
            {/* Panel Interview Card */}
            <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-start gap-3">
                <UsersIcon size="sm" className="mt-0.5 flex-shrink-0 text-[#80018a]" />
                <div>
                  <h4 className="font-medium text-gray-900">
                    {t(
                      "help.gettingStarted.schedulingBasics.interviewerAssignment.panelInterview.title"
                    )}
                  </h4>
                  <p className="mt-1 text-sm text-gray-600">
                    {t(
                      "help.gettingStarted.schedulingBasics.interviewerAssignment.panelInterview.description"
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4">
            <Link
              href={`/${locale}/help/scheduler/interviewer-pools/creating-pools`}
              className="text-[#80018a] hover:underline"
            >
              {t("help.gettingStarted.schedulingBasics.interviewerAssignment.learnMore")}
            </Link>
          </p>
        </StepCard>

        {/* Step 5: Scheduling Methods */}
        <StepCard
          stepNumber={5}
          title={t("help.gettingStarted.schedulingBasics.schedulingMethods.title")}
        >
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {/* Self-Scheduling Card */}
            <div className="rounded-sm border border-gray-200 bg-white p-4">
              <h4 className="font-semibold text-gray-900">
                {t("help.gettingStarted.schedulingBasics.schedulingMethods.selfScheduling.title")}
              </h4>
              <p className="mt-2 text-sm text-gray-600">
                {t(
                  "help.gettingStarted.schedulingBasics.schedulingMethods.selfScheduling.description"
                )}
              </p>
              <div className="mt-3">
                <p className="text-sm font-medium text-gray-900">
                  {t("help.gettingStarted.schedulingBasics.schedulingMethods.selfScheduling.pros")}
                </p>
                <ul className="mt-1 space-y-1">
                  <li className="flex items-start gap-2">
                    <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                    <span className="text-sm text-gray-600">
                      {t(
                        "help.gettingStarted.schedulingBasics.schedulingMethods.selfScheduling.prosList.pickTimes"
                      )}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                    <span className="text-sm text-gray-600">
                      {t(
                        "help.gettingStarted.schedulingBasics.schedulingMethods.selfScheduling.prosList.noBackAndForth"
                      )}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                    <span className="text-sm text-gray-600">
                      {t(
                        "help.gettingStarted.schedulingBasics.schedulingMethods.selfScheduling.prosList.fasterSchedule"
                      )}
                    </span>
                  </li>
                </ul>
              </div>
              <p className="mt-3 text-sm font-medium text-[#80018a]">
                {t("help.gettingStarted.schedulingBasics.schedulingMethods.selfScheduling.bestFor")}
              </p>
            </div>
            {/* Direct Scheduling Card */}
            <div className="rounded-sm border border-gray-200 bg-white p-4">
              <h4 className="font-semibold text-gray-900">
                {t("help.gettingStarted.schedulingBasics.schedulingMethods.directScheduling.title")}
              </h4>
              <p className="mt-2 text-sm text-gray-600">
                {t(
                  "help.gettingStarted.schedulingBasics.schedulingMethods.directScheduling.description"
                )}
              </p>
              <div className="mt-3">
                <p className="text-sm font-medium text-gray-900">
                  {t(
                    "help.gettingStarted.schedulingBasics.schedulingMethods.directScheduling.pros"
                  )}
                </p>
                <ul className="mt-1 space-y-1">
                  <li className="flex items-start gap-2">
                    <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                    <span className="text-sm text-gray-600">
                      {t(
                        "help.gettingStarted.schedulingBasics.schedulingMethods.directScheduling.prosList.moreControl"
                      )}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                    <span className="text-sm text-gray-600">
                      {t(
                        "help.gettingStarted.schedulingBasics.schedulingMethods.directScheduling.prosList.betterPanels"
                      )}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                    <span className="text-sm text-gray-600">
                      {t(
                        "help.gettingStarted.schedulingBasics.schedulingMethods.directScheduling.prosList.limitedAvailability"
                      )}
                    </span>
                  </li>
                </ul>
              </div>
              <p className="mt-3 text-sm font-medium text-[#80018a]">
                {t(
                  "help.gettingStarted.schedulingBasics.schedulingMethods.directScheduling.bestFor"
                )}
              </p>
            </div>
          </div>
        </StepCard>

        {/* Step 6: Scheduling Windows */}
        <StepCard
          stepNumber={6}
          title={t("help.gettingStarted.schedulingBasics.schedulingWindows.title")}
          description={t("help.gettingStarted.schedulingBasics.schedulingWindows.description")}
        >
          <ComparisonTable
            className="mt-4"
            headers={[
              t("help.gettingStarted.schedulingBasics.schedulingWindows.headers.setting"),
              t("help.gettingStarted.schedulingBasics.schedulingWindows.headers.example"),
              t("help.gettingStarted.schedulingBasics.schedulingWindows.headers.useCase"),
            ]}
            rows={[
              [
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.next7Days.setting"
                ),
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.next7Days.example"
                ),
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.next7Days.useCase"
                ),
              ],
              [
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.next14Days.setting"
                ),
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.next14Days.example"
                ),
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.next14Days.useCase"
                ),
              ],
              [
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.next30Days.setting"
                ),
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.next30Days.example"
                ),
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.next30Days.useCase"
                ),
              ],
              [
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.customRange.setting"
                ),
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.customRange.example"
                ),
                t(
                  "help.gettingStarted.schedulingBasics.schedulingWindows.options.customRange.useCase"
                ),
              ],
            ]}
          />
          <Callout variant="warning" title={t("help.common.ui.warning")} className="mt-4">
            {t("help.gettingStarted.schedulingBasics.schedulingWindows.warning")}
          </Callout>
        </StepCard>

        {/* Step 7: Buffer Time */}
        <StepCard
          stepNumber={7}
          title={t("help.gettingStarted.schedulingBasics.bufferTime.title")}
          description={t("help.gettingStarted.schedulingBasics.bufferTime.description")}
        >
          <div className="mt-3 rounded-sm border border-gray-200 bg-gray-50 p-4">
            <ul className="space-y-2">
              {["writeFeedback", "takeBreak", "prepare", "handleOverruns"].map((purpose) => (
                <li key={purpose} className="flex items-start gap-2">
                  <CheckIcon size="sm" className="mt-0.5 flex-shrink-0 text-green-500" />
                  <span className="text-sm text-gray-700">
                    {t(`help.gettingStarted.schedulingBasics.bufferTime.purposes.${purpose}`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <ComparisonTable
            className="mt-4"
            headers={[
              t("help.gettingStarted.schedulingBasics.bufferTime.headers.buffer"),
              t("help.gettingStarted.schedulingBasics.bufferTime.headers.useCase"),
            ]}
            rows={[
              [
                t("help.gettingStarted.schedulingBasics.bufferTime.options.0min.buffer"),
                t("help.gettingStarted.schedulingBasics.bufferTime.options.0min.useCase"),
              ],
              [
                t("help.gettingStarted.schedulingBasics.bufferTime.options.15min.buffer"),
                t("help.gettingStarted.schedulingBasics.bufferTime.options.15min.useCase"),
              ],
              [
                t("help.gettingStarted.schedulingBasics.bufferTime.options.30min.buffer"),
                t("help.gettingStarted.schedulingBasics.bufferTime.options.30min.useCase"),
              ],
              [
                t("help.gettingStarted.schedulingBasics.bufferTime.options.60min.buffer"),
                t("help.gettingStarted.schedulingBasics.bufferTime.options.60min.useCase"),
              ],
            ]}
          />
        </StepCard>

        {/* Step 8: Calendar Integration */}
        <StepCard
          stepNumber={8}
          title={t("help.gettingStarted.schedulingBasics.calendarIntegration.title")}
          description={t("help.gettingStarted.schedulingBasics.calendarIntegration.description")}
        >
          <div className="mt-4 space-y-4">
            {/* Reading Availability Card */}
            <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-start gap-3">
                <CalendarIcon size="sm" className="mt-0.5 flex-shrink-0 text-[#80018a]" />
                <div>
                  <h4 className="font-medium text-gray-900">
                    {t(
                      "help.gettingStarted.schedulingBasics.calendarIntegration.readingAvailability.title"
                    )}
                  </h4>
                  <p className="mt-1 text-sm text-gray-600">
                    {t(
                      "help.gettingStarted.schedulingBasics.calendarIntegration.readingAvailability.description"
                    )}
                  </p>
                </div>
              </div>
            </div>
            {/* Creating Events Card */}
            <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-start gap-3">
                <CalendarIcon size="sm" className="mt-0.5 flex-shrink-0 text-[#80018a]" />
                <div>
                  <h4 className="font-medium text-gray-900">
                    {t(
                      "help.gettingStarted.schedulingBasics.calendarIntegration.creatingEvents.title"
                    )}
                  </h4>
                  <p className="mt-1 text-sm text-gray-600">
                    {t(
                      "help.gettingStarted.schedulingBasics.calendarIntegration.creatingEvents.description"
                    )}
                  </p>
                </div>
              </div>
            </div>
            {/* Real-Time Updates Card */}
            <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
              <div className="flex items-start gap-3">
                <CalendarIcon size="sm" className="mt-0.5 flex-shrink-0 text-[#80018a]" />
                <div>
                  <h4 className="font-medium text-gray-900">
                    {t(
                      "help.gettingStarted.schedulingBasics.calendarIntegration.realTimeUpdates.title"
                    )}
                  </h4>
                  <p className="mt-1 text-sm text-gray-600">
                    {t(
                      "help.gettingStarted.schedulingBasics.calendarIntegration.realTimeUpdates.description"
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4">
            <Link
              href={`/${locale}/help/scheduler/availability/calendar-sync`}
              className="text-[#80018a] hover:underline"
            >
              {t("help.gettingStarted.schedulingBasics.calendarIntegration.learnMore")}
            </Link>
          </p>
        </StepCard>

        {/* Next Steps Section */}
        <section>
          <h2 className="mb-4 text-xl font-semibold text-gray-900">
            {t("help.gettingStarted.schedulingBasics.nextSteps.title")}
          </h2>
          <CardGrid columns={2}>
            <FeatureCard
              icon={<LayersIcon size="md" />}
              title={t("help.gettingStarted.schedulingBasics.nextSteps.createTemplates.title")}
              description={t(
                "help.gettingStarted.schedulingBasics.nextSteps.createTemplates.description"
              )}
              href="/help/scheduler/interview-templates/creating-templates"
            />
            <FeatureCard
              icon={<ClockIcon size="md" />}
              title={t("help.gettingStarted.schedulingBasics.nextSteps.setAvailability.title")}
              description={t(
                "help.gettingStarted.schedulingBasics.nextSteps.setAvailability.description"
              )}
              href="/help/scheduler/availability/setting-availability"
            />
          </CardGrid>
        </section>
      </div>

      <NextPrevNavigation
        previous={{
          title: t("help.common.navigation.items.yourFirstInterview"),
          href: "/help/scheduler/getting-started/your-first-interview",
        }}
        next={{
          title: t("help.common.navigation.items.creatingTemplates"),
          href: "/help/scheduler/interview-templates/creating-templates",
        }}
      />
    </div>
  )
}
