"use client"

import { useState } from "react"

import { AnimatePresence, motion } from "framer-motion"
import createDOMPurify from "isomorphic-dompurify"
import type { E164Number } from "libphonenumber-js"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type {
  CustomFieldFormState,
  FixedFieldKey,
  JobPageProps,
  QuestionGroupReferenceFormState,
  SortableFormItem,
} from "@/types/job-posting"
import { isCustomFieldItem, isQuestionGroupRefItem } from "@/types/job-posting"

import { Button } from "../atoms/button"
import { PhoneInput } from "../atoms/external/phone-input"
import { Heading } from "../atoms/heading"
import { Image } from "../atoms/image"
import { Label } from "../atoms/label"
import { CVUploadField } from "../molecules/cv-upload-field"
import { JobPageFooter } from "../organisms/external/job-page-footer"

/**
 * ModernJobPage - Two-column layout with tabs (Ashby-inspired)
 *
 * Used by:
 * - Form builder preview (mode="preview")
 * - Public job posting page (mode="live")
 */
export function ModernJobPage({
  title,
  description,
  departmentName,
  locations,
  organizationName,
  organizationLogo,
  fixedFields,
  fixedFieldsOrder,
  customFields,
  questionGroupReferences = [],
  sortableItems,
  fastTrack,
  mode,
  onSubmit,
  onFileSelect,
  careersUrl,
}: JobPageProps) {
  const t = useTranslations()
  const [activeTab, setActiveTab] = useState<"overview" | "application">("overview")
  const isPreview = mode === "preview"

  // Format locations for display (without Remote - that's shown separately)
  const formatLocations = () => {
    if (!locations || locations.length === 0) return null
    return locations
      .map((loc) => {
        const parts = [loc.cityName, loc.countryName].filter(Boolean)
        return parts.length > 0 ? parts.join(", ") : null
      })
      .filter(Boolean)
      .join(" • ")
  }

  const locationDisplay = formatLocations()
  const hasRemoteLocation = locations?.some((loc) => loc.isRemote) ?? false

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

  const showFooter = mode === "live"

  return (
    <div className="font-secondary flex min-h-full flex-col bg-white">
      <div className="flex-1">
        {/* Company Logo - Centered */}
        <div className="flex justify-center pt-6 pb-2">
          {organizationLogo ? (
            <div className="relative h-20 w-20">
              <Image
                src={organizationLogo}
                alt={organizationName || t("common.organization")}
                fill
                className="object-contain"
                sizes="80px"
              />
            </div>
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-purple-100">
              <span className="text-3xl font-bold text-purple-600">
                {organizationName?.[0]?.toUpperCase() || "C"}
              </span>
            </div>
          )}
        </div>

        {/* Header Section - Title with arrow overlay */}
        <div className="relative mx-auto max-w-4xl px-4 pb-6 md:px-6">
          {/* Back to Careers - absolute at far left, same row as title */}
          {careersUrl && (
            <a
              href={careersUrl}
              className="absolute top-2 -left-4 inline-flex items-center text-gray-900 transition-colors hover:text-gray-600"
              aria-label={t("jobPostings.backToCareers")}
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </a>
          )}

          {/* Job Title - Centered */}
          <Heading level={1} size="2xl" className="text-center text-gray-900">
            {title || <span className="text-gray-300">{t("jobPostings.preview.jobTitle")}</span>}
          </Heading>
        </div>

        {/* Two-column layout - stacked on mobile */}
        <div className="mx-auto max-w-4xl px-4 pb-8 md:flex md:px-6">
          {/* Mobile: Horizontal chips below title */}
          <div className="mb-6 flex flex-wrap justify-center gap-2 md:hidden">
            {departmentName && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
            {hasRemoteLocation && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1.5 text-sm font-medium text-purple-700">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {t("common.remote")}
              </span>
            )}
          </div>

          {/* Desktop: Left Sidebar - Job Metadata */}
          <div className="hidden md:block md:w-48 md:flex-shrink-0 md:border-r md:border-gray-100 md:pr-6">
            <div className="divide-y divide-gray-100">
              {locationDisplay && (
                <div className="py-4 first:pt-0">
                  <MetadataItem label={t("jobPostings.preview.location")} value={locationDisplay} />
                </div>
              )}
              {hasRemoteLocation && (
                <div className="py-4 first:pt-0">
                  <MetadataItem
                    label={t("jobPostings.preview.locationType")}
                    value={t("common.remote")}
                  />
                </div>
              )}
              {departmentName && (
                <div className="py-4 first:pt-0">
                  <MetadataItem
                    label={t("jobPostings.preview.department")}
                    value={departmentName}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Content - Tabs */}
          <div className="flex-1 md:pl-8">
            {/* Tab Navigation - Sticky on mobile */}
            <div className="sticky top-0 z-10 -mx-4 bg-white px-4 pt-2 md:relative md:mx-0 md:px-0 md:pt-0">
              <div className="mb-6 flex gap-2 border-b border-gray-200 md:gap-6">
                <TabButton
                  active={activeTab === "overview"}
                  onClick={() => setActiveTab("overview")}
                >
                  {t("jobPostings.preview.overview")}
                </TabButton>
                <TabButton
                  active={activeTab === "application"}
                  onClick={() => setActiveTab("application")}
                >
                  {t("jobPostings.preview.application")}
                </TabButton>
              </div>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === "overview" ? (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                >
                  <OverviewTab
                    description={description}
                    fastTrack={fastTrack}
                    onApplyClick={() => setActiveTab("application")}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="application"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                >
                  <ApplicationTab
                    fixedFields={fixedFields}
                    fixedFieldsOrder={fixedFieldsOrder}
                    customFields={customFields}
                    questionGroupReferences={questionGroupReferences}
                    sortableItems={sortableItems}
                    isPreview={isPreview}
                    onSubmit={handleSubmit}
                    onFileSelect={onFileSelect}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      {showFooter && <JobPageFooter />}
    </div>
  )
}

// =============================================================================
// Metadata Item
// =============================================================================

interface MetadataItemProps {
  readonly label: string
  readonly value: string
  readonly icon?: React.ReactNode
}

function MetadataItem({ label, value, icon }: MetadataItemProps) {
  return (
    <div>
      <p className="mb-1 text-xs tracking-wide text-gray-500 uppercase">{label}</p>
      <div className="flex items-center gap-1.5">
        {icon && <span className="text-gray-500">{icon}</span>}
        <p className="text-sm font-medium text-gray-900">{value}</p>
      </div>
    </div>
  )
}

// =============================================================================
// Tab Button
// =============================================================================

interface TabButtonProps {
  readonly active: boolean
  readonly onClick: () => void
  readonly children: React.ReactNode
}

function TabButton({ active, onClick, children }: TabButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative min-h-[44px] px-1 pb-3 text-sm font-medium transition-colors",
        "md:min-h-0 md:px-0",
        active ? "text-gray-900" : "text-gray-500 hover:text-gray-700"
      )}
    >
      {children}
      {active && <div className="absolute right-0 bottom-0 left-0 h-0.5 bg-gray-900" />}
    </button>
  )
}

// =============================================================================
// Fast Track Badge
// =============================================================================

function FastTrackBadge() {
  const t = useTranslations()

  return (
    <div className="flex items-start gap-3 rounded-sm border-2 border-dashed border-gray-300 bg-gray-50 p-4">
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
// Overview Tab
// =============================================================================

interface OverviewTabProps {
  readonly description: string
  readonly fastTrack: boolean
  readonly onApplyClick: () => void
}

function OverviewTab({ description, fastTrack, onApplyClick }: OverviewTabProps) {
  const t = useTranslations()
  const DOMPurify = createDOMPurify()
  const sanitizedDescription = description ? DOMPurify.sanitize(description) : ""

  return (
    <div>
      {/* Fast Track Badge */}
      {fastTrack && (
        <div className="mb-6">
          <FastTrackBadge />
        </div>
      )}

      {/* Description content */}
      {description && description !== "<p></p>" ? (
        <div
          className="max-w-none text-gray-600 [&_a]:text-purple-600 [&_a]:no-underline hover:[&_a]:underline [&_h1]:mt-6 [&_h1]:mb-4 [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:text-gray-900 [&_h2]:mt-5 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-gray-900 [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-gray-900 [&_h4]:mt-3 [&_h4]:mb-2 [&_h4]:text-base [&_h4]:font-semibold [&_h4]:text-gray-900 [&_li]:my-0.5 [&_ol]:my-2 [&_p]:my-2 [&_p]:leading-relaxed [&_ul]:my-2"
          dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
        />
      ) : (
        <p className="text-sm text-gray-400 italic">{t("jobPostings.preview.emptyDescription")}</p>
      )}

      {/* Apply Button - Always at the bottom */}
      <div className="mt-8 border-t border-gray-100 pt-6">
        <Button
          type="button"
          onClick={onApplyClick}
          className="w-full rounded-sm bg-gray-900 py-3 text-white hover:bg-gray-800"
        >
          {t("jobPostings.preview.applyForJob")}
        </Button>
      </div>
    </div>
  )
}

// =============================================================================
// Application Tab
// =============================================================================

interface ApplicationTabProps {
  readonly fixedFields: JobPageProps["fixedFields"]
  readonly fixedFieldsOrder: FixedFieldKey[]
  readonly customFields: CustomFieldFormState[]
  readonly questionGroupReferences?: QuestionGroupReferenceFormState[]
  readonly sortableItems?: SortableFormItem[]
  readonly isPreview: boolean
  readonly onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  readonly onFileSelect?: (file: File | null) => void
}

function ApplicationTab({
  fixedFields,
  fixedFieldsOrder,
  customFields,
  questionGroupReferences = [],
  sortableItems,
  isPreview,
  onSubmit,
  onFileSelect,
}: ApplicationTabProps) {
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

  const renderSortableItem = (item: SortableFormItem) => {
    if (isCustomFieldItem(item)) {
      return <CustomFormField key={item.id} field={item.data} disabled={isPreview} />
    }
    if (isQuestionGroupRefItem(item)) {
      return <QuestionGroupPreviewCard key={item.id} reference={item.data} />
    }
    return null
  }

  const renderFixedField = (field: { key: FixedFieldKey; label: string; required: boolean }) => {
    if (field.key === "cv") {
      return (
        <CVUploadField
          key={field.key}
          label={field.label}
          required={field.required}
          disabled={isPreview}
          onFileSelect={onFileSelect}
        />
      )
    }
    if (field.key === "phone") {
      return (
        <div key={field.key}>
          <Label htmlFor={field.key} className="mb-2 block text-sm font-medium text-gray-700">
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
          />
        </div>
      )
    }
    return (
      <FormField
        key={field.key}
        name={field.key}
        label={field.label}
        required={field.required}
        placeholder={getPlaceholder(field.key)}
        disabled={isPreview}
      />
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Fixed Fields */}
      {enabledFixedFields.map(renderFixedField)}

      {/* Custom Fields & Question Group References */}
      {/* When sortableItems is provided (preview mode), render in unified order */}
      {/* Otherwise (live mode), render separate arrays */}
      {sortableItems && sortableItems.length > 0 ? (
        sortableItems.map(renderSortableItem)
      ) : (
        <>
          {customFields.map((field) => (
            <CustomFormField key={field.id} field={field} disabled={isPreview} />
          ))}
          {isPreview &&
            questionGroupReferences.map((ref) => (
              <QuestionGroupPreviewCard key={ref.id} reference={ref} />
            ))}
        </>
      )}

      {/* Submit Button */}
      <div className="pt-4">
        <Button
          type="submit"
          disabled={isPreview}
          className={cn(
            "w-full rounded-sm bg-gray-900 py-3 text-white hover:bg-gray-800",
            isPreview && "cursor-not-allowed"
          )}
        >
          {t("jobPostings.preview.submitApplication")}
        </Button>
      </div>
    </form>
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
  readonly placeholder?: string
  readonly type?: "text" | "textarea"
  readonly disabled: boolean
}

function FormField({
  name,
  label,
  required,
  placeholder,
  type = "text",
  disabled,
}: FormFieldProps) {
  const baseClasses = "w-full text-sm border border-gray-300 rounded-sm bg-white"
  const disabledClasses = disabled ? "text-gray-400" : "text-gray-900"

  // Helper to render the appropriate input element
  function renderInput() {
    if (type === "textarea") {
      if (disabled) {
        return (
          <div className={cn(baseClasses, disabledClasses, "h-24 px-4 py-3")}>{placeholder}</div>
        )
      }
      return (
        <textarea
          id={name}
          name={name}
          required={required}
          placeholder={placeholder}
          className={cn(baseClasses, "h-24 px-4 py-3")}
        />
      )
    }
    // Text input
    if (disabled) {
      return (
        <div className={cn(baseClasses, disabledClasses, "flex h-12 items-center px-4 py-3")}>
          {placeholder || "Type here..."}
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
        className={cn(baseClasses, "h-12 px-4 py-3")}
      />
    )
  }

  return (
    <div>
      <Label htmlFor={name} className="mb-2 block text-sm font-medium text-gray-900">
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
          placeholder={field.placeholder}
          type="textarea"
          disabled={disabled}
        />
      )

    case "RADIO": {
      // Helper to get radio option className
      const getRadioOptionClassName = (isFirst: boolean) => {
        if (disabled) {
          return isFirst
            ? "border-gray-900 bg-white text-gray-900"
            : "border-gray-300 bg-white text-gray-600"
        }
        return "cursor-pointer border-gray-300 bg-white text-gray-600 hover:border-gray-400"
      }

      return (
        <div>
          <Label className="mb-3 block text-sm font-medium text-gray-900">
            {label}
            {field.required && <span className="ml-0.5 text-red-500">*</span>}
          </Label>
          <div className="flex gap-3">
            {field.options.length > 0 ? (
              field.options.map((option, idx) => (
                <label
                  key={option.id}
                  className={cn(
                    "rounded-sm border px-5 py-2.5 text-sm transition-colors",
                    getRadioOptionClassName(idx === 0)
                  )}
                >
                  <input
                    type="radio"
                    name={field.id}
                    value={option.value || option.label}
                    disabled={disabled}
                    defaultChecked={idx === 0}
                    className="sr-only"
                  />
                  {option.label || t("jobPostings.preview.option", { n: idx + 1 })}
                </label>
              ))
            ) : (
              <span className="text-xs text-gray-400 italic">
                {t("jobPostings.preview.noOptions")}
              </span>
            )}
          </div>
        </div>
      )
    }

    case "DROPDOWN":
      return (
        <div>
          <Label htmlFor={field.id} className="mb-2 block text-sm font-medium text-gray-900">
            {label}
            {field.required && <span className="ml-0.5 text-red-500">*</span>}
          </Label>
          {disabled ? (
            <div className="flex h-12 w-full items-center justify-between rounded-sm border border-gray-300 bg-white px-4 py-3 text-sm text-gray-400">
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
            <div className="relative">
              <select
                id={field.id}
                name={field.id}
                required={field.required}
                className="h-12 w-full appearance-none rounded-sm border border-gray-300 bg-white px-4 py-3 pr-10 text-sm"
              >
                <option value="">{t("jobPostings.preview.selectOption")}</option>
                {field.options.map((option) => (
                  <option key={option.id} value={option.value || option.label}>
                    {option.label}
                  </option>
                ))}
              </select>
              <svg
                className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          )}
        </div>
      )

    default:
      return null
  }
}

// =============================================================================
// Question Group Preview Card
// =============================================================================

// Valid question types that CustomFormField can render
const VALID_QUESTION_TYPES = ["TEXT", "TEXTAREA", "RADIO", "DROPDOWN"] as const
type ValidQuestionType = (typeof VALID_QUESTION_TYPES)[number]

function isValidQuestionType(type: string): type is ValidQuestionType {
  return (VALID_QUESTION_TYPES as readonly string[]).includes(type)
}

interface QuestionGroupPreviewCardProps {
  readonly reference: QuestionGroupReferenceFormState
}

function QuestionGroupPreviewCard({ reference }: QuestionGroupPreviewCardProps) {
  const t = useTranslations()
  const questions = reference.questions || []

  return (
    <div className="rounded-sm border-2 border-dashed border-purple-200 bg-purple-50/50 p-4">
      {/* Header */}
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-sm bg-purple-100">
          <svg
            className="h-4 w-4 text-purple-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
            />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-purple-900">{reference.questionGroupName}</span>
            <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-700">
              {t("jobQuestions.questionsCount", { count: reference.questionCount })}
            </span>
          </div>
          {reference.questionGroupDescription && (
            <p className="mt-0.5 truncate text-sm text-purple-600">
              {reference.questionGroupDescription}
            </p>
          )}
        </div>
      </div>

      {/* Questions */}
      {questions.length > 0 && (
        <div className="space-y-4 border-t border-purple-200 pt-4">
          {questions
            .filter((q) => isValidQuestionType(q.type))
            .map((question, index) => (
              <CustomFormField
                key={question.id}
                field={{
                  id: question.id,
                  type: question.type as CustomFieldFormState["type"],
                  label: question.label,
                  placeholder: question.placeholder || "",
                  required: question.required,
                  order: index,
                  options: (question.options || []).map((opt) => ({
                    id: opt.id,
                    label: opt.label,
                    value: opt.value,
                  })),
                }}
                disabled={true}
              />
            ))}
        </div>
      )}
    </div>
  )
}
