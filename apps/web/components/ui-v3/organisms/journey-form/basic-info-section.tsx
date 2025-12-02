"use client"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { Input } from "@/components/ui-v3/atoms/input"
import { FormField } from "@/components/ui-v3/molecules/form-field"
import { useTranslations } from "@/lib/i18n"

interface BasicInfoSectionProps {
  title: string
  department: string
  location: string
  onTitleChange: (title: string) => void
  onDepartmentChange: (department: string) => void
  onLocationChange: (location: string) => void
  errors?: {
    title?: string
  }
}

export function BasicInfoSection({
  title,
  department,
  location,
  onTitleChange,
  onDepartmentChange,
  onLocationChange,
  errors,
}: BasicInfoSectionProps) {
  const t = useTranslations()

  return (
    <div className="space-y-5 px-6 py-6">
      <div>
        <Heading level={2} size="md" className="text-gray-900">
          {t("journeys.form.basicInfo")}
        </Heading>
        <p className="mt-1 text-sm text-gray-500">{t("journeys.form.basicInfoSubtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <FormField
          label={t("journeys.form.title")}
          required
          error={errors?.title}
          className="lg:col-span-2"
        >
          <Input
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder={t("journeys.form.titlePlaceholder")}
            error={!!errors?.title}
          />
        </FormField>

        <FormField label={t("journeys.form.department")}>
          <Input
            value={department}
            onChange={(e) => onDepartmentChange(e.target.value)}
            placeholder={t("journeys.form.departmentPlaceholder")}
          />
        </FormField>

        <FormField label={t("journeys.form.location")}>
          <Input
            value={location}
            onChange={(e) => onLocationChange(e.target.value)}
            placeholder={t("journeys.form.locationPlaceholder")}
          />
        </FormField>
      </div>
    </div>
  )
}
