"use client"

import { Label } from "@/components/ui-v3/atoms/label"
import { useTranslations } from "@/lib/i18n"

import { SectionWrapper } from "./section-wrapper"

interface JobsSectionProps {
  readonly jobsShowSearch: boolean
  readonly onChange: (data: { jobsShowSearch?: boolean }) => void
  readonly disabled?: boolean
}

export function JobsSection({ jobsShowSearch = true, onChange, disabled }: JobsSectionProps) {
  const t = useTranslations()

  return (
    <SectionWrapper
      title={t("careerPage.sections.jobs")}
      description={t("careerPage.sections.jobsDescription")}
    >
      <div className="space-y-4">
        {/* Show Search */}
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line crocova/no-html-in-compositions -- Native checkbox input type */}
          <input
            type="checkbox"
            id="jobsShowSearch"
            checked={jobsShowSearch}
            onChange={(e) => onChange({ jobsShowSearch: e.target.checked })}
            disabled={disabled}
            className="h-4 w-4 rounded-sm border-gray-300 text-purple-600 focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-offset-2"
          />
          <Label htmlFor="jobsShowSearch" className="cursor-pointer">
            {t("careerPage.jobs.showSearch")}
          </Label>
        </div>
      </div>
    </SectionWrapper>
  )
}
