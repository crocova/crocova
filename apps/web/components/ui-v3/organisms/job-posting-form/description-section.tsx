"use client"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { RichTextEditor } from "@/components/ui-v3/atoms/rich-text-editor"
import { useTranslations } from "@/lib/i18n"

interface DescriptionSectionProps {
  readonly description: string
  readonly onDescriptionChange: (description: string) => void
  readonly errors?: {
    description?: string
  }
}

export function DescriptionSection({
  description,
  onDescriptionChange,
  errors,
}: DescriptionSectionProps) {
  const t = useTranslations()

  return (
    <div className="space-y-5 px-6 py-6">
      <div>
        <Heading level={2} size="md" className="text-gray-900">
          {t("jobPostings.form.description")}
        </Heading>
        <p className="mt-1 text-sm text-gray-500">{t("jobPostings.form.descriptionSubtitle")}</p>
      </div>

      <div data-field="description" className="space-y-2">
        <RichTextEditor
          value={description}
          onChange={onDescriptionChange}
          placeholder={t("jobPostings.form.descriptionPlaceholder")}
          error={!!errors?.description}
          minHeight="280px"
        />
        {errors?.description && (
          <span className="font-secondary text-xs text-red-600" role="alert">
            {errors.description}
          </span>
        )}
      </div>
    </div>
  )
}
