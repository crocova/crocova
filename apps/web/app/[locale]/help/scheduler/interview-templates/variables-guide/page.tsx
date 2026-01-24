"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  ComparisonTable,
  NextPrevNavigation,
} from "@/components/help"
import { useTranslations } from "@/lib/i18n"

export default function VariablesGuidePage() {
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
          { label: t("help.templates.variablesGuide.title") },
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
              d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
            />
          </svg>
        }
        title={t("help.templates.variablesGuide.title")}
        description={t("help.templates.variablesGuide.lead")}
        readingTime={t("help.templates.variablesGuide.readingTime")}
      />

      {/* What Are Variables */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.variablesGuide.whatAreVariables.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.templates.variablesGuide.whatAreVariables.description")}
        </p>

        <div className="mb-4 rounded-sm border border-gray-200 bg-gray-50 p-4">
          <p className="mb-2 text-sm font-medium text-gray-900">
            Syntax:{" "}
            <code className="rounded bg-gray-200 px-2 py-0.5 text-[#80018a]">
              {t("help.templates.variablesGuide.whatAreVariables.syntax")}
            </code>
          </p>
        </div>

        {/* Example */}
        <div className="rounded-sm border border-[#80018a]/20 bg-[#80018a]/5 p-4">
          <h3 className="mb-3 text-sm font-medium text-gray-900">Example</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-medium text-gray-500">Before (template)</p>
              <code className="block rounded-sm border border-gray-200 bg-white p-3 text-sm text-gray-700">
                {t("help.templates.variablesGuide.whatAreVariables.example.before")}
              </code>
            </div>
            <div>
              <p className="mb-1 text-xs font-medium text-gray-500">After (sent to candidate)</p>
              <code className="block rounded-sm border border-green-200 bg-green-50 p-3 text-sm text-gray-700">
                {t("help.templates.variablesGuide.whatAreVariables.example.after")}
              </code>
            </div>
          </div>
        </div>
      </section>

      {/* Available Variables */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.templates.variablesGuide.availableVariables.title")}
        </h2>

        {/* Candidate Variables */}
        <div className="mb-6">
          <h3 className="mb-3 flex items-center gap-2 text-lg font-medium text-gray-900">
            <svg
              className="h-5 w-5 text-[#80018a]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            {t("help.templates.variablesGuide.availableVariables.candidate.title")}
          </h3>
          <ComparisonTable
            headers={["Variable", "Description", "Example"]}
            rows={[
              [
                <code key="v1" className="text-[#80018a]">
                  {t(
                    "help.templates.variablesGuide.availableVariables.candidate.candidateName.variable"
                  )}
                </code>,
                t(
                  "help.templates.variablesGuide.availableVariables.candidate.candidateName.description"
                ),
                t(
                  "help.templates.variablesGuide.availableVariables.candidate.candidateName.example"
                ),
              ],
              [
                <code key="v2" className="text-[#80018a]">
                  {t(
                    "help.templates.variablesGuide.availableVariables.candidate.candidateEmail.variable"
                  )}
                </code>,
                t(
                  "help.templates.variablesGuide.availableVariables.candidate.candidateEmail.description"
                ),
                t(
                  "help.templates.variablesGuide.availableVariables.candidate.candidateEmail.example"
                ),
              ],
              [
                <code key="v3" className="text-[#80018a]">
                  {t(
                    "help.templates.variablesGuide.availableVariables.candidate.candidateFirstName.variable"
                  )}
                </code>,
                t(
                  "help.templates.variablesGuide.availableVariables.candidate.candidateFirstName.description"
                ),
                t(
                  "help.templates.variablesGuide.availableVariables.candidate.candidateFirstName.example"
                ),
              ],
            ]}
          />
        </div>

        {/* Job Variables */}
        <div className="mb-6">
          <h3 className="mb-3 flex items-center gap-2 text-lg font-medium text-gray-900">
            <svg
              className="h-5 w-5 text-[#80018a]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            {t("help.templates.variablesGuide.availableVariables.job.title")}
          </h3>
          <ComparisonTable
            headers={["Variable", "Description", "Example"]}
            rows={[
              [
                <code key="v4" className="text-[#80018a]">
                  {t("help.templates.variablesGuide.availableVariables.job.jobTitle.variable")}
                </code>,
                t("help.templates.variablesGuide.availableVariables.job.jobTitle.description"),
                t("help.templates.variablesGuide.availableVariables.job.jobTitle.example"),
              ],
              [
                <code key="v5" className="text-[#80018a]">
                  {t("help.templates.variablesGuide.availableVariables.job.jobDepartment.variable")}
                </code>,
                t("help.templates.variablesGuide.availableVariables.job.jobDepartment.description"),
                t("help.templates.variablesGuide.availableVariables.job.jobDepartment.example"),
              ],
            ]}
          />
        </div>

        {/* Interview Variables */}
        <div className="mb-6">
          <h3 className="mb-3 flex items-center gap-2 text-lg font-medium text-gray-900">
            <svg
              className="h-5 w-5 text-[#80018a]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            {t("help.templates.variablesGuide.availableVariables.interview.title")}
          </h3>
          <ComparisonTable
            headers={["Variable", "Description", "Example"]}
            rows={[
              [
                <code key="v6" className="text-[#80018a]">
                  {t(
                    "help.templates.variablesGuide.availableVariables.interview.interviewDateTime.variable"
                  )}
                </code>,
                t(
                  "help.templates.variablesGuide.availableVariables.interview.interviewDateTime.description"
                ),
                t(
                  "help.templates.variablesGuide.availableVariables.interview.interviewDateTime.example"
                ),
              ],
              [
                <code key="v7" className="text-[#80018a]">
                  {t(
                    "help.templates.variablesGuide.availableVariables.interview.interviewDuration.variable"
                  )}
                </code>,
                t(
                  "help.templates.variablesGuide.availableVariables.interview.interviewDuration.description"
                ),
                t(
                  "help.templates.variablesGuide.availableVariables.interview.interviewDuration.example"
                ),
              ],
              [
                <code key="v8" className="text-[#80018a]">
                  {t(
                    "help.templates.variablesGuide.availableVariables.interview.interviewerNames.variable"
                  )}
                </code>,
                t(
                  "help.templates.variablesGuide.availableVariables.interview.interviewerNames.description"
                ),
                t(
                  "help.templates.variablesGuide.availableVariables.interview.interviewerNames.example"
                ),
              ],
              [
                <code key="v9" className="text-[#80018a]">
                  {t(
                    "help.templates.variablesGuide.availableVariables.interview.interviewMeetingLink.variable"
                  )}
                </code>,
                t(
                  "help.templates.variablesGuide.availableVariables.interview.interviewMeetingLink.description"
                ),
                t(
                  "help.templates.variablesGuide.availableVariables.interview.interviewMeetingLink.example"
                ),
              ],
            ]}
          />
        </div>

        {/* Booking Variables */}
        <div className="mb-6">
          <h3 className="mb-3 flex items-center gap-2 text-lg font-medium text-gray-900">
            <svg
              className="h-5 w-5 text-[#80018a]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
              />
            </svg>
            {t("help.templates.variablesGuide.availableVariables.booking.title")}
          </h3>
          <ComparisonTable
            headers={["Variable", "Description", "Example"]}
            rows={[
              [
                <code key="v10" className="text-[#80018a]">
                  {t(
                    "help.templates.variablesGuide.availableVariables.booking.bookingLink.variable"
                  )}
                </code>,
                t(
                  "help.templates.variablesGuide.availableVariables.booking.bookingLink.description"
                ),
                t("help.templates.variablesGuide.availableVariables.booking.bookingLink.example"),
              ],
              [
                <code key="v11" className="text-[#80018a]">
                  {t(
                    "help.templates.variablesGuide.availableVariables.booking.rescheduleLink.variable"
                  )}
                </code>,
                t(
                  "help.templates.variablesGuide.availableVariables.booking.rescheduleLink.description"
                ),
                t(
                  "help.templates.variablesGuide.availableVariables.booking.rescheduleLink.example"
                ),
              ],
              [
                <code key="v12" className="text-[#80018a]">
                  {t(
                    "help.templates.variablesGuide.availableVariables.booking.cancelLink.variable"
                  )}
                </code>,
                t(
                  "help.templates.variablesGuide.availableVariables.booking.cancelLink.description"
                ),
                t("help.templates.variablesGuide.availableVariables.booking.cancelLink.example"),
              ],
            ]}
          />
        </div>

        {/* Organization Variables */}
        <div>
          <h3 className="mb-3 flex items-center gap-2 text-lg font-medium text-gray-900">
            <svg
              className="h-5 w-5 text-[#80018a]"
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
            {t("help.templates.variablesGuide.availableVariables.organization.title")}
          </h3>
          <ComparisonTable
            headers={["Variable", "Description", "Example"]}
            rows={[
              [
                <code key="v13" className="text-[#80018a]">
                  {t(
                    "help.templates.variablesGuide.availableVariables.organization.organizationName.variable"
                  )}
                </code>,
                t(
                  "help.templates.variablesGuide.availableVariables.organization.organizationName.description"
                ),
                t(
                  "help.templates.variablesGuide.availableVariables.organization.organizationName.example"
                ),
              ],
            ]}
          />
        </div>
      </section>

      {/* Where to Use Variables */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.variablesGuide.whereToUse.title")}
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-sm bg-[#80018a]/10">
              <svg
                className="h-5 w-5 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h3 className="mb-1 font-medium text-gray-900">Meeting Description</h3>
            <p className="text-sm text-gray-600">
              {t("help.templates.variablesGuide.whereToUse.locations.meetingDescription")}
            </p>
          </div>

          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-sm bg-[#80018a]/10">
              <svg
                className="h-5 w-5 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h3 className="mb-1 font-medium text-gray-900">Email Templates</h3>
            <p className="text-sm text-gray-600">
              {t("help.templates.variablesGuide.whereToUse.locations.emailTemplates")}
            </p>
          </div>

          <div className="rounded-sm border border-gray-200 bg-white p-4">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-sm bg-[#80018a]/10">
              <svg
                className="h-5 w-5 text-[#80018a]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
            </div>
            <h3 className="mb-1 font-medium text-gray-900">Notifications</h3>
            <p className="text-sm text-gray-600">
              {t("help.templates.variablesGuide.whereToUse.locations.notifications")}
            </p>
          </div>
        </div>
      </section>

      {/* Best Practices */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.variablesGuide.bestPractices.title")}
        </h2>

        <div className="space-y-3">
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
            <p className="text-sm text-gray-700">
              {t("help.templates.variablesGuide.bestPractices.practices.test")}
            </p>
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
            <p className="text-sm text-gray-700">
              {t("help.templates.variablesGuide.bestPractices.practices.fallbacks")}
            </p>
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
            <p className="text-sm text-gray-700">
              {t("help.templates.variablesGuide.bestPractices.practices.formatting")}
            </p>
          </div>
          <div className="flex items-start gap-3 rounded-sm border border-[#80018a]/20 bg-[#80018a]/5 p-4">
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
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <p className="text-sm text-gray-700">
              <span className="font-medium">Important:</span>{" "}
              {t("help.templates.variablesGuide.bestPractices.practices.links")}
            </p>
          </div>
        </div>
      </section>

      {/* Troubleshooting */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.variablesGuide.troubleshooting.title")}
        </h2>

        <div className="space-y-4">
          {/* Variable not being replaced */}
          <Callout
            variant="warning"
            title={t("help.templates.variablesGuide.troubleshooting.notReplacing.problem")}
          >
            <ul className="mt-2 space-y-1 text-sm">
              <li>
                • {t("help.templates.variablesGuide.troubleshooting.notReplacing.solutions.1")}
              </li>
              <li>
                • {t("help.templates.variablesGuide.troubleshooting.notReplacing.solutions.2")}
              </li>
              <li>
                • {t("help.templates.variablesGuide.troubleshooting.notReplacing.solutions.3")}
              </li>
            </ul>
          </Callout>

          {/* Variable showing as empty */}
          <Callout
            variant="warning"
            title={t("help.templates.variablesGuide.troubleshooting.showingEmpty.problem")}
          >
            <ul className="mt-2 space-y-1 text-sm">
              <li>
                • {t("help.templates.variablesGuide.troubleshooting.showingEmpty.solutions.1")}
              </li>
              <li>
                • {t("help.templates.variablesGuide.troubleshooting.showingEmpty.solutions.2")}
              </li>
            </ul>
          </Callout>
        </div>
      </section>

      {/* Navigation */}
      <NextPrevNavigation
        previous={{
          title: t("help.templates.templateSettings.title"),
          href: "/help/scheduler/interview-templates/template-settings",
        }}
        next={{
          title: t("help.templates.bestPractices.title"),
          href: "/help/scheduler/interview-templates/best-practices",
        }}
      />
    </div>
  )
}
