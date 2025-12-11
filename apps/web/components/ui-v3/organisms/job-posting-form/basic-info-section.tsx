"use client"

import { useState } from "react"

import type { CreateJobPostingLocationDto, JobPostingLocationDto } from "@crocova/types"

import { Button } from "@/components/ui-v3/atoms/button"
import { Heading } from "@/components/ui-v3/atoms/heading"
import { HelpCircleIcon } from "@/components/ui-v3/atoms/icons"
import { Input } from "@/components/ui-v3/atoms/input"
import { DepartmentSelector } from "@/components/ui-v3/molecules/department-selector"
import { FormField } from "@/components/ui-v3/molecules/form-field"
import { LocationSelector } from "@/components/ui-v3/molecules/location-selector"
import { JobPostingHelpModal } from "@/components/ui-v3/organisms/job-posting-help/job-posting-help-modal"
import { useTranslations } from "@/lib/i18n"

interface BasicInfoSectionProps {
  readonly title: string
  readonly departmentId: string | null
  readonly locations: JobPostingLocationDto[] | CreateJobPostingLocationDto[]
  readonly onTitleChange: (title: string) => void
  readonly onDepartmentChange: (departmentId: string | null, departmentName?: string) => void
  readonly onLocationsChange: (locations: CreateJobPostingLocationDto[]) => void
  readonly errors?: {
    title?: string
    department?: string
    locations?: string
  }
}

export function BasicInfoSection({
  title,
  departmentId,
  locations,
  onTitleChange,
  onDepartmentChange,
  onLocationsChange,
  errors,
}: BasicInfoSectionProps) {
  const t = useTranslations()
  const [showHelpModal, setShowHelpModal] = useState(false)

  return (
    <div className="space-y-5 px-6 py-6">
      <div className="flex items-start justify-between">
        <div>
          <Heading level={2} size="md" className="text-gray-900">
            {t("jobPostings.form.basicInfo")}
          </Heading>
          <p className="mt-1 text-sm text-gray-500">{t("jobPostings.form.basicInfoSubtitle")}</p>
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

      <JobPostingHelpModal isOpen={showHelpModal} onClose={() => setShowHelpModal(false)} />

      <div className="grid grid-cols-1 gap-5">
        <div data-field="title">
          <FormField label={t("jobPostings.form.title")} required error={errors?.title}>
            <Input
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder={t("jobPostings.form.titlePlaceholder")}
              error={!!errors?.title}
            />
          </FormField>
        </div>

        <div data-field="department" className="flex flex-col gap-1.5">
          <DepartmentSelector
            value={departmentId}
            onChange={onDepartmentChange}
            showLabel
            error={!!errors?.department}
          />
          {errors?.department && (
            <span className="font-secondary text-xs text-red-600" role="alert">
              {errors.department}
            </span>
          )}
        </div>

        <div data-field="locations" className="flex flex-col gap-1.5">
          <LocationSelector
            value={locations}
            onChange={onLocationsChange}
            minLocations={0}
            error={!!errors?.locations}
            showLabel
          />
          {errors?.locations && (
            <span className="font-secondary text-xs text-red-600" role="alert">
              {errors.locations}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
