"use client"

import { useCallback, useState } from "react"

import { useLocale, useTranslations } from "@/lib/i18n"
import {
  getTemplatesByCategory,
  TEMPLATE_CATEGORY_IDS,
} from "@/lib/templates/job-posting-templates"
import type { JobPostingTemplate, JobPostingTemplateCategory } from "@/types/job-posting-template"

import { Checkbox } from "../../atoms/checkbox"
import { Heading } from "../../atoms/heading"
import { Label } from "../../atoms/label"
import { TemplateCategoryTabs } from "../../molecules/template-category-tabs"
import { TemplatePickerCard } from "../../molecules/template-picker-card"

interface TemplatePickerProps {
  readonly onSelect: (template: JobPostingTemplate | null) => void
  readonly onSkipPreferenceChange?: (skip: boolean) => void
  readonly skipPreference?: boolean
}

export function TemplatePicker({
  onSelect,
  onSkipPreferenceChange,
  skipPreference = false,
}: TemplatePickerProps) {
  const t = useTranslations()
  const locale = useLocale()
  const [activeCategory, setActiveCategory] = useState<JobPostingTemplateCategory | "all">("all")
  const [dontShowAgain, setDontShowAgain] = useState(skipPreference)

  const filteredTemplates = getTemplatesByCategory(activeCategory, locale)

  const handleCategoryChange = useCallback((category: JobPostingTemplateCategory | "all") => {
    setActiveCategory(category)
  }, [])

  const handleDontShowAgainChange = useCallback(
    (checked: boolean) => {
      setDontShowAgain(checked)
      onSkipPreferenceChange?.(checked)
    },
    [onSkipPreferenceChange]
  )

  const handleStartFromScratch = useCallback(() => {
    onSelect(null)
  }, [onSelect])

  const handleSelectTemplate = useCallback(
    (template: JobPostingTemplate) => {
      onSelect(template)
    },
    [onSelect]
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <Heading level={1} size="xl" className="mb-2">
          {t("jobPostings.templates.chooseTemplate")}
        </Heading>
        <p className="text-gray-500">{t("jobPostings.templates.subtitle")}</p>
      </div>

      {/* Category Tabs */}
      <div className="mb-8">
        <TemplateCategoryTabs
          categoryIds={TEMPLATE_CATEGORY_IDS}
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
        />
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Start from scratch - always first */}
        <TemplatePickerCard template={null} onClick={handleStartFromScratch} isBlank />

        {/* Template cards */}
        {filteredTemplates.map((template) => (
          <TemplatePickerCard
            key={template.id}
            template={template}
            onClick={() => handleSelectTemplate(template)}
          />
        ))}
      </div>

      {/* Don't show again checkbox */}
      <div className="mt-8 flex justify-center">
        <Label className="flex cursor-pointer items-center gap-2 text-sm text-gray-500">
          <Checkbox checked={dontShowAgain} onCheckedChange={handleDontShowAgainChange} />
          <span>{t("jobPostings.templates.dontShowAgain")}</span>
        </Label>
      </div>
    </div>
  )
}
