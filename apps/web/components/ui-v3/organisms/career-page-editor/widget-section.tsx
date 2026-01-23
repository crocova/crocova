"use client"

import { useState } from "react"

import { Button } from "@/components/ui-v3/atoms/button"
import { HelpTooltip } from "@/components/ui-v3/atoms/help-tooltip"
import { Label } from "@/components/ui-v3/atoms/label"
import { useTranslations } from "@/lib/i18n"

import { SectionWrapper } from "./section-wrapper"

interface WidgetSectionProps {
  readonly organizationSlug: string
  readonly primaryColor?: string
  readonly inline?: boolean
}

export function WidgetSection({
  organizationSlug,
  primaryColor = "#fcfcfd",
  inline,
}: WidgetSectionProps) {
  const t = useTranslations()
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [showFilters, setShowFilters] = useState(true)
  const [groupBy, setGroupBy] = useState<"none" | "department" | "location">("none")
  const [copied, setCopied] = useState(false)

  // Generate the widget embed code
  const widgetScript = `<!-- Crocova Jobs Widget -->
<div id="crocova-jobs-widget"
  data-org="${organizationSlug}"
  data-theme="${theme}"
  data-show-filters="${showFilters}"
  data-group-by="${groupBy}"
  data-primary-color="${primaryColor}"
></div>
<script src="${typeof window !== "undefined" ? window.location.origin : ""}/widget/jobs.js" async></script>`

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(widgetScript)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy:", err)
    }
  }

  const content = (
    <div className="space-y-6">
      {/* Help note */}
      <p className="text-xs text-gray-500">{t("careerPage.help.widget.overview")}</p>

      {/* Widget Options */}
      <div className="space-y-4">
        {/* Theme */}
        <div className="space-y-2">
          <Label className="inline-flex items-center gap-1.5">
            {t("careerPage.widget.options.theme")}
            <HelpTooltip content={t("careerPage.help.widget.theme")} />
          </Label>
          <div className="flex gap-2">
            {[
              { value: "light" as const, label: t("careerPage.widget.options.light") },
              { value: "dark" as const, label: t("careerPage.widget.options.dark") },
            ].map((option) => (
              /* eslint-disable-next-line crocova/no-html-in-compositions -- Custom toggle pill buttons */
              <button
                key={option.value}
                onClick={() => setTheme(option.value)}
                className={`rounded-sm border px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none ${
                  theme === option.value
                    ? "border-purple-500 bg-purple-50 text-purple-700"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Show Filters */}
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line crocova/no-html-in-compositions -- Native checkbox input type */}
          <input
            type="checkbox"
            id="widgetShowFilters"
            checked={showFilters}
            onChange={(e) => setShowFilters(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
          />
          <Label
            htmlFor="widgetShowFilters"
            className="inline-flex cursor-pointer items-center gap-1.5"
          >
            {t("careerPage.widget.options.showFilters")}
            <HelpTooltip content={t("careerPage.help.widget.showFilters")} />
          </Label>
        </div>

        {/* Group By */}
        <div className="space-y-2">
          <Label className="inline-flex items-center gap-1.5">
            {t("careerPage.widget.options.groupBy")}
            <HelpTooltip content={t("careerPage.help.widget.groupBy")} />
          </Label>
          <div className="flex gap-2">
            {[
              { value: "none" as const, label: t("careerPage.jobs.groupByNone") },
              { value: "department" as const, label: t("careerPage.jobs.groupByDepartment") },
              { value: "location" as const, label: t("careerPage.jobs.groupByLocation") },
            ].map((option) => (
              /* eslint-disable-next-line crocova/no-html-in-compositions -- Custom toggle pill buttons */
              <button
                key={option.value}
                onClick={() => setGroupBy(option.value)}
                className={`rounded-sm border px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:outline-none ${
                  groupBy === option.value
                    ? "border-purple-500 bg-purple-50 text-purple-700"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Embed Code */}
      <div className="space-y-2">
        <Label className="inline-flex items-center gap-1.5">
          {t("careerPage.widget.embedCode")}
          <HelpTooltip content={t("careerPage.help.widget.embedCode")} />
        </Label>
        <div className="relative">
          <pre className="overflow-x-auto rounded-sm border border-gray-200 bg-gray-50 p-4 text-sm text-gray-800">
            <code>{widgetScript}</code>
          </pre>
        </div>
        <Button onClick={handleCopyCode} variant="outline" className="w-full">
          {copied ? t("careerPage.widget.copied") : t("careerPage.widget.copyCode")}
        </Button>
      </div>

      {/* Preview */}
      <div className="space-y-2">
        <Label>{t("careerPage.widget.preview")}</Label>
        <div
          className={`rounded-sm border p-4 ${
            theme === "dark" ? "border-gray-700 bg-gray-900" : "border-gray-200 bg-white"
          }`}
        >
          <WidgetPreview
            theme={theme}
            showFilters={showFilters}
            groupBy={groupBy}
            primaryColor={primaryColor}
            t={t}
          />
        </div>
      </div>
    </div>
  )

  if (inline) {
    return content
  }

  return (
    <SectionWrapper
      title={t("careerPage.widget.title")}
      description={t("careerPage.widget.description")}
    >
      {content}
    </SectionWrapper>
  )
}

// Widget Preview Component
function WidgetPreview({
  theme,
  showFilters,
  groupBy,
  primaryColor,
  t,
}: {
  readonly theme: "light" | "dark"
  readonly showFilters: boolean
  readonly groupBy: string
  readonly primaryColor: string
  readonly t: (key: string) => string
}) {
  const isDark = theme === "dark"
  const textColor = isDark ? "text-gray-100" : "text-gray-900"
  const bgColor = isDark ? "bg-gray-800" : "bg-gray-50"
  const borderColor = isDark ? "border-gray-700" : "border-gray-200"

  // Mock job data for preview
  type MockJob = { title: string; department: string; location: string }
  const mockJobs: MockJob[] = [
    { title: t("careerPage.widget.mockJob1"), department: "Engineering", location: "Remote" },
    { title: t("careerPage.widget.mockJob2"), department: "Product", location: "New York, US" },
    { title: t("careerPage.widget.mockJob3"), department: "Design", location: "London, UK" },
  ]

  function getGroupedJobs(): Record<string, MockJob[]> | null {
    if (groupBy === "department") {
      return { Engineering: [mockJobs[0]], Product: [mockJobs[1]], Design: [mockJobs[2]] }
    }
    if (groupBy === "location") {
      return { Remote: [mockJobs[0]], "New York, US": [mockJobs[1]], "London, UK": [mockJobs[2]] }
    }
    return null
  }
  const grouped = getGroupedJobs()

  return (
    <div className="space-y-4">
      {showFilters && (
        /* eslint-disable-next-line crocova/no-html-in-compositions -- Preview readonly search input */
        <input
          type="text"
          placeholder={t("careerPage.widget.searchPlaceholder")}
          readOnly
          className={`w-full rounded-sm border px-4 py-2 text-sm ${borderColor} ${bgColor} ${textColor}`}
        />
      )}

      {grouped ? (
        Object.entries(grouped).map(([group, jobs]) => (
          <div key={group}>
            {/* eslint-disable-next-line crocova/no-html-in-compositions -- Preview group heading */}
            <h4 className={`mb-2 text-sm font-semibold ${textColor}`}>{group}</h4>
            <div className="space-y-2">
              {jobs.map((job) => (
                <JobPreviewCard
                  key={`job-${job.title}`}
                  job={job}
                  isDark={isDark}
                  primaryColor={primaryColor}
                />
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="space-y-2">
          {mockJobs.map((job) => (
            <JobPreviewCard
              key={`job-${job.title}`}
              job={job}
              isDark={isDark}
              primaryColor={primaryColor}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function JobPreviewCard({
  job,
  isDark,
  primaryColor: _primaryColor,
}: {
  readonly job: { title: string; department: string; location: string }
  readonly isDark: boolean
  readonly primaryColor: string
}) {
  const bgColor = isDark ? "bg-gray-800" : "bg-white"
  const borderColor = isDark ? "border-gray-700" : "border-gray-200"
  const textColor = isDark ? "text-gray-100" : "text-gray-900"
  const mutedColor = isDark ? "text-gray-400" : "text-gray-500"

  return (
    <div
      className={`flex items-center justify-between rounded-sm border p-3 ${bgColor} ${borderColor}`}
    >
      <div>
        <div className={`font-medium ${textColor}`}>{job.title}</div>
        <div className={`text-xs ${mutedColor}`}>
          {job.department} &middot; {job.location}
        </div>
      </div>
      <svg
        className={mutedColor}
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 5l7 7-7 7" />
      </svg>
    </div>
  )
}
