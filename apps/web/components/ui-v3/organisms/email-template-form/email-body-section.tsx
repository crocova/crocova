"use client"

import type { RefObject } from "react"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { RichTextEditor, type RichTextEditorRef } from "@/components/ui-v3/atoms/rich-text-editor"
import { FormField } from "@/components/ui-v3/molecules/form-field"
import { useTranslations } from "@/lib/i18n"

interface EmailBodySectionProps {
  readonly body: string
  readonly onBodyChange: (body: string) => void
  readonly errors?: {
    body?: string
  }
  // Editor ref for variable insertion from parent
  readonly editorRef?: RefObject<RichTextEditorRef | null>
  // Focus handler for tracking active field
  readonly onBodyFocus?: () => void
  // Handler for variable chip clicks in the editor
  readonly onVariableClick?: (variableKey: string) => void
}

export function EmailBodySection({
  body,
  onBodyChange,
  errors,
  editorRef,
  onBodyFocus,
  onVariableClick,
}: EmailBodySectionProps) {
  const t = useTranslations()

  return (
    <div className="space-y-5 px-6 py-6">
      <div>
        <Heading level={2} size="md" className="text-gray-900">
          {t("emailTemplates.form.emailBody")}
        </Heading>
        <p className="mt-1 text-sm text-gray-500">{t("emailTemplates.form.emailBodySubtitle")}</p>
      </div>

      <FormField label={t("emailTemplates.form.body")} required error={errors?.body}>
        <RichTextEditor
          ref={editorRef}
          value={body}
          onChange={onBodyChange}
          onFocus={onBodyFocus}
          onVariableClick={onVariableClick}
          placeholder={t("emailTemplates.form.bodyPlaceholder")}
          error={!!errors?.body}
          minHeight="400px"
        />
      </FormField>
    </div>
  )
}
