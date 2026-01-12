"use client"

import { useState } from "react"

import type { E164Number } from "libphonenumber-js"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { CustomFieldFormState, FixedFieldKey, JobPageProps } from "@/types/job-posting"

import { Button } from "../atoms/button"
import { PhoneInput } from "../atoms/external/phone-input"
import { Heading } from "../atoms/heading"
import { Image } from "../atoms/image"
import { Label } from "../atoms/label"
import { CVUploadField } from "../molecules/cv-upload-field"
import { JobPageFooter } from "../organisms/external/job-page-footer"

/**
 * ClassicJobPage - Single-column centered layout for job postings
 *
 * Used by:
 * - Form builder preview (mode="preview")
 * - Public job posting page (mode="live")
 */
export function ClassicJobPage({
  title,
  description,
  departmentName,
  locations,
  organizationName,
  organizationLogo,
  fixedFields,
  fixedFieldsOrder,
  customFields,
  fastTrack,
  mode,
  onSubmit,
  onFileSelect,
}: JobPageProps) {
  const isPreview = mode === "preview"
  const showFooter = mode === "live"

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isPreview || !onSubmit) return

    const formData = new FormData(e.currentTarget)
    const data: Record<string, string> = {}
    formData.forEach((value, key) => {
      data[key] = value.toString()
    })
    onSubmit(data)
  }

  return (
    <div className="font-secondary flex min-h-full flex-col bg-white">
      <div className="flex-1">
        <div className="mx-auto max-w-2xl">
          {/* Job Header - syncs with basic-info form section */}
          <div data-section="basic-info">
            <JobHeader
              title={title}
              departmentName={departmentName}
              locations={locations}
              organizationName={organizationName}
              organizationLogo={organizationLogo}
            />
          </div>

          {/* Job Description - syncs with description form section */}
          <div data-section="description">
            {description && description !== "<p></p>" && (
              <JobDescription description={description} />
            )}
          </div>

          {/* Fast Track Badge - syncs with fast-track form section */}
          {/* Always render wrapper for sync scroll, content is conditional */}
          <div data-section="fast-track">
            {fastTrack && (
              <div className="px-6 pb-4">
                <FastTrackBadge />
              </div>
            )}
          </div>

          {/* Application Form - syncs with custom-fields form section */}
          <div data-section="custom-fields">
            <ApplicationForm
              fixedFields={fixedFields}
              fixedFieldsOrder={fixedFieldsOrder}
              customFields={customFields}
              isPreview={isPreview}
              onSubmit={handleSubmit}
              onFileSelect={onFileSelect}
            />
          </div>
        </div>
      </div>
      {showFooter && <JobPageFooter />}
    </div>
  )
}

// =============================================================================
// Job Header
// =============================================================================

interface JobHeaderProps {
  readonly title: string
  readonly departmentName?: string | null
  readonly locations?: {
    cityName?: string | null
    countryName?: string | null
    isRemote?: boolean
  }[]
  readonly organizationName?: string
  readonly organizationLogo?: string | null
}

function JobHeader({
  title,
  departmentName,
  locations,
  organizationName,
  organizationLogo,
}: JobHeaderProps) {
  const t = useTranslations()

  // Format locations for display
  const formatLocations = () => {
    if (!locations || locations.length === 0) return null
    return locations
      .map((loc) => {
        if (loc.isRemote) {
          const parts = [loc.cityName, loc.countryName, t("common.remote")].filter(Boolean)
          return parts.join(", ")
        }
        const parts = [loc.cityName, loc.countryName].filter(Boolean)
        return parts.length > 0 ? parts.join(", ") : null
      })
      .filter(Boolean)
      .join(" • ")
  }

  const locationDisplay = formatLocations()

  return (
    <div className="px-4 pt-6 pb-4 md:px-6 md:pt-8 md:pb-6">
      {/* Company Logo - Centered */}
      <div className="mb-6 flex justify-center">
        {organizationLogo ? (
          <div className="relative h-24 w-24">
            <Image
              src={organizationLogo}
              alt={organizationName || t("common.organization")}
              fill
              className="object-contain"
              sizes="96px"
            />
          </div>
        ) : (
          <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-gray-100 bg-white shadow-lg">
            <span className="text-4xl font-bold text-purple-600">
              {organizationName?.[0]?.toUpperCase() || "C"}
            </span>
          </div>
        )}
      </div>

      {/* Job Title */}
      <Heading level={1} size="2xl" className="mb-2 text-gray-900">
        {title || <span className="text-gray-300">{t("jobPostings.preview.jobTitle")}</span>}
      </Heading>

      {/* Meta Info */}
      <div className="flex flex-col gap-2 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
        {departmentName && (
          <span className="inline-flex items-center gap-1.5 font-medium text-gray-700">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
            {departmentName}
          </span>
        )}
        {locationDisplay && (
          <span className="inline-flex items-center gap-1.5 font-medium text-gray-700">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            {locationDisplay}
          </span>
        )}
      </div>
    </div>
  )
}

// =============================================================================
// Fast Track Badge
// =============================================================================

function FastTrackBadge() {
  const t = useTranslations()

  return (
    <div className="flex items-start gap-3 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4">
      <svg
        className="mt-0.5 h-5 w-5 flex-shrink-0 text-gray-700"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>
      <div>
        <p className="text-sm font-medium text-gray-900">
          {t("jobPostings.preview.priorityReview")}
        </p>
        <p className="text-sm text-gray-600">{t("jobPostings.preview.humanReachOut")}</p>
      </div>
    </div>
  )
}

// =============================================================================
// Job Description
// =============================================================================

interface JobDescriptionProps {
  readonly description: string
}

function JobDescription({ description }: JobDescriptionProps) {
  return (
    <div className="px-4 pb-4 md:px-6 md:pb-6">
      <div
        className="prose prose-sm prose-headings:text-gray-900 prose-headings:font-semibold prose-h2:text-base prose-h2:mt-4 prose-h2:mb-2 prose-h3:text-sm prose-h3:mt-3 prose-h3:mb-1.5 prose-p:my-2 prose-p:leading-relaxed prose-p:min-h-[1.5em] prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5 prose-a:text-purple-600 prose-a:no-underline hover:prose-a:underline max-w-none text-gray-600 [&_p_br:only-child]:block [&_p:empty]:block [&_p:empty]:min-h-[1em] [&_p:has(br:only-child)]:min-h-[1em]"
        dangerouslySetInnerHTML={{ __html: description }}
      />
    </div>
  )
}

// =============================================================================
// Application Form
// =============================================================================

interface ApplicationFormProps {
  readonly fixedFields: JobPageProps["fixedFields"]
  readonly fixedFieldsOrder: FixedFieldKey[]
  readonly customFields: CustomFieldFormState[]
  readonly isPreview: boolean
  readonly onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  readonly onFileSelect?: (file: File | null) => void
}

function ApplicationForm({
  fixedFields,
  fixedFieldsOrder,
  customFields,
  isPreview,
  onSubmit,
  onFileSelect,
}: ApplicationFormProps) {
  const t = useTranslations()
  const [phoneValue, setPhoneValue] = useState<E164Number | undefined>()

  const fieldLabels: Record<FixedFieldKey, string> = {
    name: t("jobPostings.preview.fields.name"),
    email: t("jobPostings.preview.fields.email"),
    cv: t("jobPostings.preview.fields.cv"),
    phone: t("jobPostings.preview.fields.phone"),
  }

  const enabledFixedFields = fixedFieldsOrder
    .filter((key) => fixedFields[key].enabled)
    .map((key) => ({
      key,
      label: fieldLabels[key],
      required: fixedFields[key].required,
    }))

  const hasFields = enabledFixedFields.length > 0 || customFields.length > 0

  if (!hasFields) return null

  return (
    <div className="px-4 pb-4 md:px-6 md:pb-6">
      {/* Section Header */}
      <div className="mb-4 border-t border-gray-100 pt-6">
        <Heading level={2} size="xs" className="tracking-wide text-gray-900 uppercase">
          {t("jobPostings.preview.applicationForm")}
        </Heading>
        <p className="mt-1 text-xs text-gray-500">{t("jobPostings.preview.requiredFields")}</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        {/* Fixed Fields */}
        {enabledFixedFields.map((field) =>
          field.key === "cv" ? (
            <CVUploadField
              key={field.key}
              label={field.label}
              required={field.required}
              disabled={isPreview}
              onFileSelect={onFileSelect}
            />
          ) : field.key === "phone" ? (
            <div key={field.key}>
              <Label htmlFor={field.key} className="mb-1.5 block text-sm font-medium text-gray-700">
                {field.label}
                {field.required && <span className="ml-0.5 text-red-500">*</span>}
              </Label>
              <PhoneInput
                name={field.key}
                value={phoneValue}
                onChange={setPhoneValue}
                placeholder={getPlaceholder(field.key)}
                required={field.required}
                disabled={isPreview}
                className="[&_.PhoneInput]:h-10 [&_.PhoneInput]:rounded-lg [&_.PhoneInput]:border-gray-200 [&_.PhoneInput]:bg-gray-50/50"
              />
            </div>
          ) : (
            <FormField
              key={field.key}
              name={field.key}
              label={field.label}
              required={field.required}
              type="text"
              placeholder={getPlaceholder(field.key)}
              disabled={isPreview}
            />
          )
        )}

        {/* Custom Fields */}
        {customFields.map((field) => (
          <CustomFormField key={field.id} field={field} disabled={isPreview} />
        ))}

        {/* Submit Button */}
        <div className="pt-4">
          <Button
            type="submit"
            disabled={isPreview}
            className={cn(
              "w-full rounded-lg bg-gray-900 py-3 text-white hover:bg-gray-800",
              isPreview && "cursor-not-allowed opacity-90"
            )}
          >
            {t("jobPostings.preview.submitApplication")}
          </Button>
        </div>
      </form>
    </div>
  )
}

// =============================================================================
// Form Fields
// =============================================================================

function getPlaceholder(key: string): string {
  const placeholders: Record<string, string> = {
    name: "John Doe",
    email: "john@example.com",
    phone: "+1 (555) 123-4567",
  }
  return placeholders[key] || ""
}

interface FormFieldProps {
  readonly name: string
  readonly label: string
  readonly required: boolean
  readonly type: "text" | "textarea"
  readonly placeholder?: string
  readonly disabled: boolean
}

function FormField({ name, label, required, type, placeholder, disabled }: FormFieldProps) {
  const baseClasses = "w-full text-sm border border-gray-200 rounded-lg bg-gray-50/50"
  const disabledClasses = disabled ? "text-gray-400 cursor-not-allowed" : "text-gray-900"

  // Helper to render the appropriate input element
  function renderInput() {
    if (type === "textarea") {
      if (disabled) {
        return (
          <div className={cn(baseClasses, disabledClasses, "h-24 px-3 py-2")}>{placeholder}</div>
        )
      }
      return (
        <textarea
          id={name}
          name={name}
          required={required}
          placeholder={placeholder}
          className={cn(baseClasses, "h-24 px-3 py-2")}
        />
      )
    }
    // Text input
    if (disabled) {
      return (
        <div className={cn(baseClasses, disabledClasses, "flex h-12 items-center px-3 py-2")}>
          {placeholder}
        </div>
      )
    }
    return (
      <input
        id={name}
        name={name}
        type={name === "email" ? "email" : "text"}
        required={required}
        placeholder={placeholder}
        className={cn(baseClasses, "h-12 px-3 py-2")}
      />
    )
  }

  return (
    <div>
      <Label htmlFor={name} className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </Label>
      {renderInput()}
    </div>
  )
}

interface CustomFormFieldProps {
  readonly field: CustomFieldFormState
  readonly disabled: boolean
}

function CustomFormField({ field, disabled }: CustomFormFieldProps) {
  const t = useTranslations()
  const label = field.label || t("jobPostings.preview.untitledField")

  switch (field.type) {
    case "TEXT":
      return (
        <FormField
          name={field.id}
          label={label}
          required={field.required}
          type="text"
          placeholder={field.placeholder}
          disabled={disabled}
        />
      )

    case "TEXTAREA":
      return (
        <FormField
          name={field.id}
          label={label}
          required={field.required}
          type="textarea"
          placeholder={field.placeholder}
          disabled={disabled}
        />
      )

    case "RADIO":
      return (
        <div>
          <Label className="mb-2 block text-sm font-medium text-gray-700">
            {label}
            {field.required && <span className="ml-0.5 text-red-500">*</span>}
          </Label>
          <div className="space-y-2">
            {field.options.length > 0 ? (
              field.options.map((option, idx) => (
                <label
                  key={option.id}
                  className={cn(
                    "flex min-h-[48px] items-center gap-3 rounded-lg border border-gray-200 bg-gray-50/50 p-3",
                    disabled ? "cursor-not-allowed" : "cursor-pointer hover:border-gray-300"
                  )}
                >
                  <input
                    type="radio"
                    name={field.id}
                    value={option.value || option.label}
                    disabled={disabled}
                    defaultChecked={idx === 0}
                    className="h-4 w-4 border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-600">
                    {option.label || t("jobPostings.preview.option", { n: idx + 1 })}
                  </span>
                </label>
              ))
            ) : (
              <div className="text-xs text-gray-400 italic">
                {t("jobPostings.preview.noOptions")}
              </div>
            )}
          </div>
        </div>
      )

    case "DROPDOWN":
      return (
        <div>
          <Label htmlFor={field.id} className="mb-1.5 block text-sm font-medium text-gray-700">
            {label}
            {field.required && <span className="ml-0.5 text-red-500">*</span>}
          </Label>
          {disabled ? (
            <div className="flex h-12 w-full cursor-not-allowed items-center justify-between rounded-lg border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm text-gray-400">
              <span>{field.options[0]?.label || t("jobPostings.preview.selectOption")}</span>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          ) : (
            <select
              id={field.id}
              name={field.id}
              required={field.required}
              className="h-12 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 py-2 text-sm"
            >
              <option value="">{t("jobPostings.preview.selectOption")}</option>
              {field.options.map((option) => (
                <option key={option.id} value={option.value || option.label}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </div>
      )

    default:
      return null
  }
}
