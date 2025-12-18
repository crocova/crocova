"use client"

import { useCallback, useState } from "react"

import { useLocale, useTranslations } from "@/lib/i18n"
import {
  EMAIL_TEMPLATE_CATEGORY_IDS,
  getEmailTemplatesByCategory,
} from "@/lib/templates/email-templates"
import type {
  EmailTemplatePickerCategory,
  EmailTemplatePickerTemplate,
} from "@/types/email-template-picker"

import { Checkbox } from "../../atoms/checkbox"
import { Heading } from "../../atoms/heading"
import { Label } from "../../atoms/label"
import { EmailTemplateCategoryTabs } from "../../molecules/email-template-category-tabs"
import { EmailTemplatePickerCard } from "../../molecules/email-template-picker-card"

interface EmailTemplatePickerProps {
  readonly onSelect: (template: EmailTemplatePickerTemplate | null) => void
  readonly onSkipPreferenceChange?: (skip: boolean) => void
  readonly skipPreference?: boolean
}

export function EmailTemplatePicker({
  onSelect,
  onSkipPreferenceChange,
  skipPreference = false,
}: EmailTemplatePickerProps) {
  const t = useTranslations()
  const locale = useLocale()
  const [activeCategory, setActiveCategory] = useState<EmailTemplatePickerCategory | "all">("all")
  const [dontShowAgain, setDontShowAgain] = useState(skipPreference)

  const filteredTemplates = getEmailTemplatesByCategory(activeCategory, locale)

  const handleCategoryChange = useCallback((category: EmailTemplatePickerCategory | "all") => {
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
    (template: EmailTemplatePickerTemplate) => {
      onSelect(template)
    },
    [onSelect]
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <Heading level={1} size="xl" className="mb-2">
          {t("emailTemplates.picker.chooseTemplate")}
        </Heading>
        <p className="text-gray-500">{t("emailTemplates.picker.subtitle")}</p>
      </div>

      {/* Category Tabs */}
      <div className="mb-8">
        <EmailTemplateCategoryTabs
          categoryIds={EMAIL_TEMPLATE_CATEGORY_IDS}
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
        />
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Start from scratch - always first */}
        <EmailTemplatePickerCard template={null} onClick={handleStartFromScratch} isBlank />

        {/* Template cards */}
        {filteredTemplates.map((template) => (
          <EmailTemplatePickerCard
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
          <span>{t("emailTemplates.picker.dontShowAgain")}</span>
        </Label>
      </div>
    </div>
  )
}
