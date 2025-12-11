"use client"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { LockIcon } from "@/components/ui-v3/atoms/icons"
import { RichTextEditor } from "@/components/ui-v3/atoms/rich-text-editor"
import { useTranslations } from "@/lib/i18n"

interface InternalNotesSectionProps {
  readonly internalNotes: string
  readonly onInternalNotesChange: (notes: string) => void
}

export function InternalNotesSection({
  internalNotes,
  onInternalNotesChange,
}: InternalNotesSectionProps) {
  const t = useTranslations()

  return (
    <div className="px-6 py-6">
      <div className="rounded-sm border border-amber-200 bg-amber-50 p-5">
        <div className="mb-4 flex items-start gap-3">
          <div className="shrink-0 rounded-sm bg-amber-100 p-2">
            <LockIcon size="sm" className="text-amber-700" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Heading level={3} size="sm" className="text-gray-900">
                {t("jobPostings.form.internalNotes")}
              </Heading>
              <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-semibold tracking-wide text-amber-700 uppercase">
                {t("jobPostings.form.private")}
              </span>
            </div>
            <p className="mt-1 text-sm text-amber-800">
              {t("jobPostings.form.internalNotesSubtitle")}
            </p>
          </div>
        </div>

        <RichTextEditor
          value={internalNotes}
          onChange={onInternalNotesChange}
          placeholder={t("jobPostings.form.internalNotesPlaceholder")}
          minHeight="120px"
          className="bg-white"
        />
      </div>
    </div>
  )
}
