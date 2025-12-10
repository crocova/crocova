"use client"

import type { EmailTemplatePickerTemplate as EmailTemplatePickerTemplateType } from "@/types/email-template-picker"

import { EmailTemplatePicker } from "../organisms/email-template-picker"

interface EmailTemplatePickerTemplateProps {
  onSelect: (template: EmailTemplatePickerTemplateType | null) => void
  onSkipPreferenceChange?: (skip: boolean) => void
  skipPreference?: boolean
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
