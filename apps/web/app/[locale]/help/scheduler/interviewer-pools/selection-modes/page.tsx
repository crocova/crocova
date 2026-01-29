"use client"

import { ArticleHeader, Breadcrumbs, Callout, NextPrevNavigation } from "@/components/help"
import { useTranslationObject, useTranslations } from "@/lib/i18n"

export default function SelectionModesPage() {
  const t = useTranslations()
  const tObj = useTranslationObject()

  const roundRobinPros =
    tObj<Record<string, string>>("help.pools.selectionModes.availableModes.roundRobin.pros") ?? {}
  const roundRobinCons =
    tObj<Record<string, string>>("help.pools.selectionModes.availableModes.roundRobin.cons") ?? {}
  const randomPros =
    tObj<Record<string, string>>("help.pools.selectionModes.availableModes.random.pros") ?? {}
  const randomCons =
    tObj<Record<string, string>>("help.pools.selectionModes.availableModes.random.cons") ?? {}
  const leastBusyPros =
    tObj<Record<string, string>>("help.pools.selectionModes.availableModes.leastBusy.pros") ?? {}
  const leastBusyCons =
    tObj<Record<string, string>>("help.pools.selectionModes.availableModes.leastBusy.cons") ?? {}
  const changingSteps =
    tObj<Record<string, string>>("help.pools.selectionModes.changingMode.steps") ?? {}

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
          { label: t("help.pools.selectionModes.title") },
        ]}
      />

      <ArticleHeader
        icon={
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        }
        title={t("help.pools.selectionModes.title")}
        description={t("help.pools.selectionModes.lead")}
        readingTime={t("help.pools.selectionModes.readingTime")}
      />

      {/* Available Modes */}
      <section className="mb-10">
        <h2 className="mb-6 text-xl font-semibold text-gray-900">
          {t("help.pools.selectionModes.availableModes.title")}
        </h2>

        <div className="space-y-6">
          {/* Round Robin */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                <svg
                  className="h-5 w-5 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                {t("help.pools.selectionModes.availableModes.roundRobin.title")}
              </h3>
            </div>
            <p className="mb-3 text-gray-600">
              {t("help.pools.selectionModes.availableModes.roundRobin.description")}
            </p>
            <div className="mb-4 rounded-sm bg-gray-50 p-3">
              <p className="text-sm text-gray-700">
                <strong>How it works:</strong>{" "}
                {t("help.pools.selectionModes.availableModes.roundRobin.howItWorks")}
              </p>
            </div>
            <p className="mb-4 text-sm text-[#80018a]">
              <strong>Best for:</strong>{" "}
              {t("help.pools.selectionModes.availableModes.roundRobin.bestFor")}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="mb-2 text-sm font-medium text-green-700">Pros</h4>
                <ul className="space-y-1">
                  {Object.values(roundRobinPros).map((pro, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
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
                      {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 text-sm font-medium text-red-700">Cons</h4>
                <ul className="space-y-1">
                  {Object.values(roundRobinCons).map((con, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <svg
                        className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500"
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
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Random */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                <svg
                  className="h-5 w-5 text-purple-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                {t("help.pools.selectionModes.availableModes.random.title")}
              </h3>
            </div>
            <p className="mb-3 text-gray-600">
              {t("help.pools.selectionModes.availableModes.random.description")}
            </p>
            <div className="mb-4 rounded-sm bg-gray-50 p-3">
              <p className="text-sm text-gray-700">
                <strong>How it works:</strong>{" "}
                {t("help.pools.selectionModes.availableModes.random.howItWorks")}
              </p>
            </div>
            <p className="mb-4 text-sm text-[#80018a]">
              <strong>Best for:</strong>{" "}
              {t("help.pools.selectionModes.availableModes.random.bestFor")}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="mb-2 text-sm font-medium text-green-700">Pros</h4>
                <ul className="space-y-1">
                  {Object.values(randomPros).map((pro, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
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
                      {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 text-sm font-medium text-red-700">Cons</h4>
                <ul className="space-y-1">
                  {Object.values(randomCons).map((con, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <svg
                        className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500"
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
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Least Busy */}
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                <svg
                  className="h-5 w-5 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                {t("help.pools.selectionModes.availableModes.leastBusy.title")}
              </h3>
            </div>
            <p className="mb-3 text-gray-600">
              {t("help.pools.selectionModes.availableModes.leastBusy.description")}
            </p>
            <div className="mb-4 rounded-sm bg-gray-50 p-3">
              <p className="text-sm text-gray-700">
                <strong>How it works:</strong>{" "}
                {t("help.pools.selectionModes.availableModes.leastBusy.howItWorks")}
              </p>
            </div>
            <p className="mb-4 text-sm text-[#80018a]">
              <strong>Best for:</strong>{" "}
              {t("help.pools.selectionModes.availableModes.leastBusy.bestFor")}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="mb-2 text-sm font-medium text-green-700">Pros</h4>
                <ul className="space-y-1">
                  {Object.values(leastBusyPros).map((pro, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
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
                      {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 text-sm font-medium text-red-700">Cons</h4>
                <ul className="space-y-1">
                  {Object.values(leastBusyCons).map((con, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <svg
                        className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500"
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
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.selectionModes.comparison.title")}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse rounded-lg border border-gray-200 bg-white text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="border-b border-gray-200 px-4 py-3 text-left font-medium text-gray-900">
                  {t("help.pools.selectionModes.comparison.table.headers.mode")}
                </th>
                <th className="border-b border-gray-200 px-4 py-3 text-left font-medium text-gray-900">
                  {t("help.pools.selectionModes.comparison.table.headers.fairness")}
                </th>
                <th className="border-b border-gray-200 px-4 py-3 text-left font-medium text-gray-900">
                  {t("help.pools.selectionModes.comparison.table.headers.simplicity")}
                </th>
                <th className="border-b border-gray-200 px-4 py-3 text-left font-medium text-gray-900">
                  {t("help.pools.selectionModes.comparison.table.headers.workloadAware")}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border-b border-gray-200 px-4 py-3 font-medium text-gray-900">
                  Round Robin
                </td>
                <td className="border-b border-gray-200 px-4 py-3 text-gray-600">
                  {t("help.pools.selectionModes.comparison.table.roundRobin.fairness")}
                </td>
                <td className="border-b border-gray-200 px-4 py-3 text-gray-600">
                  {t("help.pools.selectionModes.comparison.table.roundRobin.simplicity")}
                </td>
                <td className="border-b border-gray-200 px-4 py-3 text-gray-600">
                  {t("help.pools.selectionModes.comparison.table.roundRobin.workloadAware")}
                </td>
              </tr>
              <tr>
                <td className="border-b border-gray-200 px-4 py-3 font-medium text-gray-900">
                  Random
                </td>
                <td className="border-b border-gray-200 px-4 py-3 text-gray-600">
                  {t("help.pools.selectionModes.comparison.table.random.fairness")}
                </td>
                <td className="border-b border-gray-200 px-4 py-3 text-gray-600">
                  {t("help.pools.selectionModes.comparison.table.random.simplicity")}
                </td>
                <td className="border-b border-gray-200 px-4 py-3 text-gray-600">
                  {t("help.pools.selectionModes.comparison.table.random.workloadAware")}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-gray-900">Least Busy</td>
                <td className="px-4 py-3 text-gray-600">
                  {t("help.pools.selectionModes.comparison.table.leastBusy.fairness")}
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {t("help.pools.selectionModes.comparison.table.leastBusy.simplicity")}
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {t("help.pools.selectionModes.comparison.table.leastBusy.workloadAware")}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Recommendations */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.selectionModes.recommendations.title")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="mb-2 text-sm font-medium text-gray-900">
              {t("help.pools.selectionModes.recommendations.small.scenario")}
            </p>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full bg-[#80018a] px-3 py-1 text-xs font-medium text-white">
                {t("help.pools.selectionModes.recommendations.small.recommendation")}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.pools.selectionModes.recommendations.small.why")}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="mb-2 text-sm font-medium text-gray-900">
              {t("help.pools.selectionModes.recommendations.large.scenario")}
            </p>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full bg-[#80018a] px-3 py-1 text-xs font-medium text-white">
                {t("help.pools.selectionModes.recommendations.large.recommendation")}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.pools.selectionModes.recommendations.large.why")}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="mb-2 text-sm font-medium text-gray-900">
              {t("help.pools.selectionModes.recommendations.varied.scenario")}
            </p>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full bg-[#80018a] px-3 py-1 text-xs font-medium text-white">
                {t("help.pools.selectionModes.recommendations.varied.recommendation")}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.pools.selectionModes.recommendations.varied.why")}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="mb-2 text-sm font-medium text-gray-900">
              {t("help.pools.selectionModes.recommendations.simple.scenario")}
            </p>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-full bg-[#80018a] px-3 py-1 text-xs font-medium text-white">
                {t("help.pools.selectionModes.recommendations.simple.recommendation")}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {t("help.pools.selectionModes.recommendations.simple.why")}
            </p>
          </div>
        </div>
      </section>

      {/* Changing Mode */}
      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900">
          {t("help.pools.selectionModes.changingMode.title")}
        </h2>
        <p className="mb-4 text-gray-600">
          {t("help.pools.selectionModes.changingMode.description")}
        </p>
        <ol className="space-y-2">
          {Object.values(changingSteps).map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#80018a] text-xs font-medium text-white">
                {i + 1}
              </span>
              <span className="text-sm text-gray-700">{step}</span>
            </li>
          ))}
        </ol>
        <Callout variant="tip" title={t("help.common.ui.tip")} className="mt-4">
          Changes only affect future bookings. Existing scheduled interviews keep their assigned
          interviewer.
        </Callout>
      </section>

      <NextPrevNavigation
        previous={{
          title: t("help.pools.addingMembers.title"),
          href: "/help/scheduler/interviewer-pools/adding-members",
        }}
        next={{
          title: t("help.pools.workloadManagement.title"),
          href: "/help/scheduler/interviewer-pools/workload-management",
        }}
      />
    </div>
  )
}
