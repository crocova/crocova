"use client"

import {
  ArticleHeader,
  Breadcrumbs,
  Callout,
  ComparisonTable,
  NextPrevNavigation,
} from "@/components/help"
import { useTranslations } from "@/lib/i18n"

export default function TemplateSettingsPage() {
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
          { label: t("help.templates.templateSettings.title") },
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
        title={t("help.templates.templateSettings.title")}
        description={t("help.templates.templateSettings.lead")}
        readingTime={t("help.templates.templateSettings.readingTime")}
      />

      {/* Basic Settings */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.templateSettings.basicSettings.title")}
        </h2>

        <div className="space-y-6">
          {/* Template Name */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t("help.templates.templateSettings.basicSettings.name.title")}
            </h3>
            <p className="mb-3 text-gray-600">
              {t("help.templates.templateSettings.basicSettings.name.description")}
            </p>
            <p className="mb-3 text-sm text-gray-500">
              <span className="font-medium">Requirements:</span>{" "}
              {t("help.templates.templateSettings.basicSettings.name.requirements")}
            </p>
            <div className="rounded-sm bg-gray-50 p-4">
              <h4 className="mb-2 text-sm font-medium text-gray-900">
                {t("help.templates.templateSettings.basicSettings.name.tips.title")}
              </h4>
              <ul className="space-y-1 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#80018a]" />
                  {t("help.templates.templateSettings.basicSettings.name.tips.tip1")}
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#80018a]" />
                  {t("help.templates.templateSettings.basicSettings.name.tips.tip2")}
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#80018a]" />
                  {t("help.templates.templateSettings.basicSettings.name.tips.tip3")}
                </li>
              </ul>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t("help.templates.templateSettings.basicSettings.description.title")}
            </h3>
            <p className="mb-3 text-gray-600">
              {t("help.templates.templateSettings.basicSettings.description.description")}
            </p>
            <p className="mb-2 text-sm text-gray-500">
              <span className="font-medium">Requirements:</span>{" "}
              {t("help.templates.templateSettings.basicSettings.description.requirements")}
            </p>
            <div className="rounded-sm border border-[#80018a]/20 bg-[#80018a]/5 p-3">
              <p className="text-sm text-gray-700">
                <span className="font-medium">Example:</span>{" "}
                {t("help.templates.templateSettings.basicSettings.description.example")}
              </p>
            </div>
          </div>

          {/* Department */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t("help.templates.templateSettings.basicSettings.department.title")}
            </h3>
            <p className="mb-2 text-gray-600">
              {t("help.templates.templateSettings.basicSettings.department.description")}
            </p>
            <p className="text-sm text-gray-500">
              <span className="font-medium">Requirements:</span>{" "}
              {t("help.templates.templateSettings.basicSettings.department.requirements")}
            </p>
          </div>
        </div>
      </section>

      {/* Interview Configuration */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.templateSettings.interviewConfiguration.title")}
        </h2>

        {/* Duration */}
        <div className="mb-6 rounded-sm border border-gray-200 bg-white p-5">
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            {t("help.templates.templateSettings.interviewConfiguration.duration.title")}
          </h3>
          <p className="mb-4 text-gray-600">
            {t("help.templates.templateSettings.interviewConfiguration.duration.description")}
          </p>
          <ComparisonTable
            headers={["Duration", "Best For"]}
            rows={[
              [
                "15 min",
                t("help.templates.templateSettings.interviewConfiguration.duration.options.15"),
              ],
              [
                "30 min",
                t("help.templates.templateSettings.interviewConfiguration.duration.options.30"),
              ],
              [
                "45 min",
                t("help.templates.templateSettings.interviewConfiguration.duration.options.45"),
              ],
              [
                "60 min",
                t("help.templates.templateSettings.interviewConfiguration.duration.options.60"),
              ],
              [
                "90 min",
                t("help.templates.templateSettings.interviewConfiguration.duration.options.90"),
              ],
              [
                "120 min",
                t("help.templates.templateSettings.interviewConfiguration.duration.options.120"),
              ],
            ]}
          />
          <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
            {t("help.templates.templateSettings.interviewConfiguration.duration.tip")}
          </Callout>
        </div>

        {/* Format */}
        <div className="mb-6 rounded-sm border border-gray-200 bg-white p-5">
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            {t("help.templates.templateSettings.interviewConfiguration.format.title")}
          </h3>
          <p className="mb-4 text-gray-600">
            {t("help.templates.templateSettings.interviewConfiguration.format.description")}
          </p>

          <div className="grid gap-4 sm:grid-cols-3">
            {/* Video Call */}
            <div className="rounded-sm border border-[#80018a]/20 bg-[#80018a]/5 p-4">
              <div className="mb-2 flex items-center gap-2">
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
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                <h4 className="font-medium text-gray-900">
                  {t(
                    "help.templates.templateSettings.interviewConfiguration.format.videoCall.title"
                  )}
                </h4>
              </div>
              <p className="mb-2 text-sm text-gray-600">
                {t(
                  "help.templates.templateSettings.interviewConfiguration.format.videoCall.description"
                )}
              </p>
              <p className="text-xs text-[#80018a]">
                {t(
                  "help.templates.templateSettings.interviewConfiguration.format.videoCall.features"
                )}
              </p>
            </div>

            {/* Phone */}
            <div className="rounded-sm border border-gray-200 bg-white p-4">
              <div className="mb-2 flex items-center gap-2">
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
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                <h4 className="font-medium text-gray-900">
                  {t("help.templates.templateSettings.interviewConfiguration.format.phone.title")}
                </h4>
              </div>
              <p className="mb-2 text-sm text-gray-600">
                {t(
                  "help.templates.templateSettings.interviewConfiguration.format.phone.description"
                )}
              </p>
              <p className="text-xs text-gray-500">
                {t("help.templates.templateSettings.interviewConfiguration.format.phone.features")}
              </p>
            </div>

            {/* In-Person */}
            <div className="rounded-sm border border-gray-200 bg-white p-4">
              <div className="mb-2 flex items-center gap-2">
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
                <h4 className="font-medium text-gray-900">
                  {t(
                    "help.templates.templateSettings.interviewConfiguration.format.inPerson.title"
                  )}
                </h4>
              </div>
              <p className="mb-2 text-sm text-gray-600">
                {t(
                  "help.templates.templateSettings.interviewConfiguration.format.inPerson.description"
                )}
              </p>
              <p className="text-xs text-gray-500">
                {t(
                  "help.templates.templateSettings.interviewConfiguration.format.inPerson.features"
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Meeting Description */}
        <div className="rounded-sm border border-gray-200 bg-white p-5">
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            {t("help.templates.templateSettings.interviewConfiguration.meetingDescription.title")}
          </h3>
          <p className="mb-3 text-gray-600">
            {t(
              "help.templates.templateSettings.interviewConfiguration.meetingDescription.description"
            )}
          </p>
          <p className="mb-2 text-sm text-gray-500">
            <span className="font-medium">Requirements:</span>{" "}
            {t(
              "help.templates.templateSettings.interviewConfiguration.meetingDescription.requirements"
            )}
          </p>
          <Callout variant="tip" title={t("help.common.ui.tip")}>
            {t(
              "help.templates.templateSettings.interviewConfiguration.meetingDescription.variables"
            )}
          </Callout>
        </div>
      </section>

      {/* Interviewer Assignment */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.templateSettings.interviewerAssignment.title")}
        </h2>

        {/* Number of Interviewers */}
        <div className="mb-6 rounded-sm border border-gray-200 bg-white p-5">
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            {t("help.templates.templateSettings.interviewerAssignment.interviewerCount.title")}
          </h3>
          <p className="mb-4 text-gray-600">
            {t(
              "help.templates.templateSettings.interviewerAssignment.interviewerCount.description"
            )}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
              <h4 className="mb-1 font-medium text-gray-900">1:1 Interview</h4>
              <p className="text-sm text-gray-600">
                {t(
                  "help.templates.templateSettings.interviewerAssignment.interviewerCount.oneOnOne"
                )}
              </p>
            </div>
            <div className="rounded-sm border border-gray-200 bg-gray-50 p-4">
              <h4 className="mb-1 font-medium text-gray-900">Panel (2-5)</h4>
              <p className="text-sm text-gray-600">
                {t("help.templates.templateSettings.interviewerAssignment.interviewerCount.panel")}
              </p>
            </div>
          </div>
        </div>

        {/* Assignment Type */}
        <div className="mb-6 rounded-sm border border-gray-200 bg-white p-5">
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            {t("help.templates.templateSettings.interviewerAssignment.assignmentType.title")}
          </h3>

          <div className="space-y-4">
            {/* From Pool */}
            <div className="rounded-sm border border-[#80018a]/20 bg-[#80018a]/5 p-4">
              <h4 className="mb-2 font-medium text-gray-900">
                {t(
                  "help.templates.templateSettings.interviewerAssignment.assignmentType.pool.title"
                )}
              </h4>
              <p className="mb-2 text-sm text-gray-600">
                {t(
                  "help.templates.templateSettings.interviewerAssignment.assignmentType.pool.description"
                )}
              </p>
              <p className="mb-2 text-sm text-gray-600">
                <span className="font-medium">How it works:</span>{" "}
                {t(
                  "help.templates.templateSettings.interviewerAssignment.assignmentType.pool.howItWorks"
                )}
              </p>
              <p className="text-xs text-[#80018a]">
                <span className="font-medium">Best for:</span>{" "}
                {t(
                  "help.templates.templateSettings.interviewerAssignment.assignmentType.pool.bestFor"
                )}
              </p>
            </div>

            {/* Specific Person */}
            <div className="rounded-sm border border-gray-200 bg-white p-4">
              <h4 className="mb-2 font-medium text-gray-900">
                {t(
                  "help.templates.templateSettings.interviewerAssignment.assignmentType.specific.title"
                )}
              </h4>
              <p className="mb-2 text-sm text-gray-600">
                {t(
                  "help.templates.templateSettings.interviewerAssignment.assignmentType.specific.description"
                )}
              </p>
              <p className="mb-2 text-sm text-gray-600">
                <span className="font-medium">How it works:</span>{" "}
                {t(
                  "help.templates.templateSettings.interviewerAssignment.assignmentType.specific.howItWorks"
                )}
              </p>
              <p className="text-xs text-gray-500">
                <span className="font-medium">Best for:</span>{" "}
                {t(
                  "help.templates.templateSettings.interviewerAssignment.assignmentType.specific.bestFor"
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Mixed Assignment */}
        <Callout variant="tip" title={t("help.common.ui.tip")}>
          {t("help.templates.templateSettings.interviewerAssignment.mixedAssignment.description")}
          <br />
          <span className="mt-1 block text-xs opacity-75">
            Example:{" "}
            {t("help.templates.templateSettings.interviewerAssignment.mixedAssignment.example")}
          </span>
        </Callout>
      </section>

      {/* Scheduling Settings */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.templateSettings.schedulingSettings.title")}
        </h2>

        <div className="space-y-4">
          {/* Scheduling Window */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="mb-1 text-lg font-medium text-gray-900">
                  {t("help.templates.templateSettings.schedulingSettings.schedulingWindow.title")}
                </h3>
                <p className="text-gray-600">
                  {t(
                    "help.templates.templateSettings.schedulingSettings.schedulingWindow.description"
                  )}
                </p>
              </div>
              <span className="rounded-sm bg-[#80018a]/10 px-2 py-1 text-xs font-medium text-[#80018a]">
                Default:{" "}
                {t("help.templates.templateSettings.schedulingSettings.schedulingWindow.default")}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Range:{" "}
              {t("help.templates.templateSettings.schedulingSettings.schedulingWindow.range")}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="rounded-sm bg-gray-50 p-2 text-center text-sm">
                <span className="font-medium text-gray-900">7 days</span>
                <p className="text-xs text-gray-500">
                  {t(
                    "help.templates.templateSettings.schedulingSettings.schedulingWindow.guidance.short"
                  )}
                </p>
              </div>
              <div className="rounded-sm bg-[#80018a]/5 p-2 text-center text-sm">
                <span className="font-medium text-gray-900">14 days</span>
                <p className="text-xs text-gray-500">
                  {t(
                    "help.templates.templateSettings.schedulingSettings.schedulingWindow.guidance.medium"
                  )}
                </p>
              </div>
              <div className="rounded-sm bg-gray-50 p-2 text-center text-sm">
                <span className="font-medium text-gray-900">30+ days</span>
                <p className="text-xs text-gray-500">
                  {t(
                    "help.templates.templateSettings.schedulingSettings.schedulingWindow.guidance.long"
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Buffer Time */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="mb-1 text-lg font-medium text-gray-900">
                  {t("help.templates.templateSettings.schedulingSettings.bufferTime.title")}
                </h3>
                <p className="text-gray-600">
                  {t("help.templates.templateSettings.schedulingSettings.bufferTime.description")}
                </p>
              </div>
              <span className="rounded-sm bg-[#80018a]/10 px-2 py-1 text-xs font-medium text-[#80018a]">
                Default:{" "}
                {t("help.templates.templateSettings.schedulingSettings.bufferTime.default")}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Range: {t("help.templates.templateSettings.schedulingSettings.bufferTime.range")}
            </p>
            <p className="mt-2 text-sm text-gray-600">
              <span className="font-medium">Why:</span>{" "}
              {t("help.templates.templateSettings.schedulingSettings.bufferTime.why")}
            </p>
          </div>
        </div>
      </section>

      {/* Reschedule Settings */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.templateSettings.rescheduleSettings.title")}
        </h2>

        <div className="space-y-4">
          {/* Allow Reschedule */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="mb-1 text-lg font-medium text-gray-900">
                  {t("help.templates.templateSettings.rescheduleSettings.allowReschedule.title")}
                </h3>
                <p className="text-gray-600">
                  {t(
                    "help.templates.templateSettings.rescheduleSettings.allowReschedule.description"
                  )}
                </p>
              </div>
              <span className="rounded-sm bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                Default:{" "}
                {t("help.templates.templateSettings.rescheduleSettings.allowReschedule.default")}
              </span>
            </div>
            <Callout variant="note" title={t("help.common.ui.note")} className="mt-3">
              {t("help.templates.templateSettings.rescheduleSettings.allowReschedule.note")}
            </Callout>
          </div>

          {/* Max Reschedules */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="mb-1 text-lg font-medium text-gray-900">
                  {t("help.templates.templateSettings.rescheduleSettings.maxReschedules.title")}
                </h3>
                <p className="text-gray-600">
                  {t(
                    "help.templates.templateSettings.rescheduleSettings.maxReschedules.description"
                  )}
                </p>
              </div>
              <span className="rounded-sm bg-[#80018a]/10 px-2 py-1 text-xs font-medium text-[#80018a]">
                Default:{" "}
                {t("help.templates.templateSettings.rescheduleSettings.maxReschedules.default")}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Range: {t("help.templates.templateSettings.rescheduleSettings.maxReschedules.range")}
            </p>
            <p className="mt-2 text-sm text-gray-600">
              {t("help.templates.templateSettings.rescheduleSettings.maxReschedules.guidance")}
            </p>
          </div>

          {/* Reschedule Deadline */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="mb-1 text-lg font-medium text-gray-900">
                  {t("help.templates.templateSettings.rescheduleSettings.rescheduleDeadline.title")}
                </h3>
                <p className="text-gray-600">
                  {t(
                    "help.templates.templateSettings.rescheduleSettings.rescheduleDeadline.description"
                  )}
                </p>
              </div>
              <span className="rounded-sm bg-[#80018a]/10 px-2 py-1 text-xs font-medium text-[#80018a]">
                Default:{" "}
                {t("help.templates.templateSettings.rescheduleSettings.rescheduleDeadline.default")}
              </span>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Range:{" "}
              {t("help.templates.templateSettings.rescheduleSettings.rescheduleDeadline.range")}
            </p>
            <p className="mt-2 text-sm text-gray-600">
              {t("help.templates.templateSettings.rescheduleSettings.rescheduleDeadline.guidance")}
            </p>
          </div>
        </div>
      </section>

      {/* Email & Notifications */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.templates.templateSettings.emailSettings.title")}
        </h2>

        <div className="space-y-4">
          {/* Booking Email Template */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t("help.templates.templateSettings.emailSettings.bookingEmailTemplate.title")}
            </h3>
            <p className="mb-3 text-gray-600">
              {t("help.templates.templateSettings.emailSettings.bookingEmailTemplate.description")}
            </p>
            <Callout variant="warning" title={t("help.common.ui.required")}>
              {t("help.templates.templateSettings.emailSettings.bookingEmailTemplate.requirements")}
            </Callout>
            <p className="mt-3 text-sm text-gray-600">
              <span className="font-medium">Tip:</span>{" "}
              {t("help.templates.templateSettings.emailSettings.bookingEmailTemplate.tip")}
            </p>
          </div>

          {/* Reminders */}
          <div className="rounded-sm border border-gray-200 bg-white p-5">
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              {t("help.templates.templateSettings.emailSettings.reminders.title")}
            </h3>
            <p className="mb-3 text-gray-600">
              {t("help.templates.templateSettings.emailSettings.reminders.description")}
            </p>
            <p className="mb-2 text-sm text-gray-500">
              <span className="font-medium">Default:</span>{" "}
              {t("help.templates.templateSettings.emailSettings.reminders.default")}
            </p>
            <p className="text-sm text-gray-600">
              {t("help.templates.templateSettings.emailSettings.reminders.customization")}
            </p>
          </div>
        </div>
      </section>

      {/* Navigation */}
      <NextPrevNavigation
        previous={{
          title: t("help.templates.creatingTemplates.title"),
          href: "/help/scheduler/interview-templates/creating-templates",
        }}
        next={{
          title: t("help.templates.variablesGuide.title"),
          href: "/help/scheduler/interview-templates/variables-guide",
        }}
      />
    </div>
  )
}
