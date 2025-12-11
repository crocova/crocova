"use client"

import type { EmailTemplatePickerTemplate as EmailTemplatePickerTemplateType } from "@/types/email-template-picker"

import { EmailTemplatePicker } from "../organisms/email-template-picker"

interface EmailTemplatePickerTemplateProps {
  readonly onSelect: (template: EmailTemplatePickerTemplateType | null) => void
  readonly onSkipPreferenceChange?: (skip: boolean) => void
  readonly skipPreference?: boolean
}

export function EmailTemplatePickerTemplate({
  onSelect,
  onSkipPreferenceChange,
  skipPreference = false,
}: EmailTemplatePickerTemplateProps) {
  return (
    <EmailTemplatePicker
      onSelect={onSelect}
      onSkipPreferenceChange={onSkipPreferenceChange}
      skipPreference={skipPreference}
    />
  )
}
