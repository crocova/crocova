"use client"

import type { JobPostingTemplate } from "@/types/job-posting-template"

import { TemplatePicker } from "../organisms/template-picker"

interface TemplatePickerTemplateProps {
  onSelect: (template: JobPostingTemplate | null) => void
  onSkipPreferenceChange?: (skip: boolean) => void
  skipPreference?: boolean
}

export function TemplatePickerTemplate({
  onSelect,
  onSkipPreferenceChange,
  skipPreference = false,
}: TemplatePickerTemplateProps) {
  return (
    <TemplatePicker
      onSelect={onSelect}
      onSkipPreferenceChange={onSkipPreferenceChange}
      skipPreference={skipPreference}
    />
  )
}
