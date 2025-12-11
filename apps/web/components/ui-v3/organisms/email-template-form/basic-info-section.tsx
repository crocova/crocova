"use client"

import { useState } from "react"

import { Button } from "@/components/ui-v3/atoms/button"
import { Dropdown } from "@/components/ui-v3/atoms/dropdown"
import { Heading } from "@/components/ui-v3/atoms/heading"
import { HelpCircleIcon } from "@/components/ui-v3/atoms/icons"
import { TokenizedInput } from "@/components/ui-v3/atoms/tokenized-input"
import { FormField } from "@/components/ui-v3/molecules/form-field"
import { EmailTemplateHelpModal } from "@/components/ui-v3/organisms/email-template-help/email-template-help-modal"
import { useTranslations } from "@/lib/i18n"
import { TemplateCategory } from "@/types/email-template"

interface BasicInfoSectionProps {
  readonly name: string
  readonly subject: string
  readonly category: TemplateCategory
  readonly onNameChange: (name: string) => void
  readonly onSubjectChange: (subject: string) => void
  readonly onCategoryChange: (category: TemplateCategory) => void
  readonly errors?: {
    name?: string
    subject?: string
    category?: string
  }
  // Focus handlers for tracking active field
  readonly onNameFocus?: () => void
  readonly onSubjectFocus?: () => void
}

export function BasicInfoSection({
  name,
  subject,
  category,
  onNameChange,
  onSubjectChange,
  onCategoryChange,
  errors,
  onNameFocus,
  onSubjectFocus,
}: BasicInfoSectionProps) {
  const t = useTranslations()
  const [showHelpModal, setShowHelpModal] = useState(false)

  const categoryOptions = [
    { value: TemplateCategory.WELCOME, label: t("emailTemplates.categories.welcome") },
    { value: TemplateCategory.FOLLOW_UP, label: t("emailTemplates.categories.followUp") },
    { value: TemplateCategory.REMINDER, label: t("emailTemplates.categories.reminder") },
    {
      value: TemplateCategory.CONFIRMATION,
      label: t("emailTemplates.categories.confirmation"),
    },
    { value: TemplateCategory.REJECTION, label: t("emailTemplates.categories.rejection") },
    {
      value: TemplateCategory.INTERVIEW_INVITATION,
      label: t("emailTemplates.categories.interviewInvitation"),
    },
    { value: TemplateCategory.CUSTOM, label: t("emailTemplates.categories.custom") },
  ]

  return (
    <div className="space-y-5 px-6 py-6">
      <div className="flex items-start justify-between">
        <div>
          <Heading level={2} size="md" className="text-gray-900">
            {t("emailTemplates.form.basicInfo")}
          </Heading>
          <p className="mt-1 text-sm text-gray-500">{t("emailTemplates.form.basicInfoSubtitle")}</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowHelpModal(true)}
          className="gap-1.5 text-gray-400 hover:text-gray-600"
        >
          <HelpCircleIcon size="sm" />
          <span>{t("common.help")}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Template Name */}
        <FormField
          label={t("emailTemplates.form.name")}
          required
          error={errors?.name}
          className="lg:col-span-2"
        >
          <TokenizedInput
            value={name}
            onChange={onNameChange}
            onFocus={onNameFocus}
            placeholder={t("emailTemplates.form.namePlaceholder")}
            error={!!errors?.name}
          />
        </FormField>

        {/* Email Subject */}
        <FormField
          label={t("emailTemplates.form.subject")}
          required
          error={errors?.subject}
          className="lg:col-span-2"
        >
          <TokenizedInput
            value={subject}
            onChange={onSubjectChange}
            onFocus={onSubjectFocus}
            placeholder={t("emailTemplates.form.subjectPlaceholder")}
            error={!!errors?.subject}
          />
        </FormField>

        {/* Category */}
        <FormField
          label={t("emailTemplates.form.category")}
          required
          error={errors?.category}
          className="lg:col-span-2"
        >
          <Dropdown
            options={categoryOptions}
            value={category}
            onChange={(value) => onCategoryChange(value as TemplateCategory)}
            error={!!errors?.category}
            className="w-full"
            fullWidth
            size="md"
          />
        </FormField>
      </div>

      {/* Help Modal */}
      <EmailTemplateHelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />
    </div>
  )
}
