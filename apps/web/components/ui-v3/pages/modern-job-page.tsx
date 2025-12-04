"use client"

import { useState } from "react"

import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { CustomFieldFormState, FixedFieldKey, JobPageProps } from "@/types/job-posting"

import { Button } from "../atoms/button"
import { Heading } from "../atoms/heading"
import { Label } from "../atoms/label"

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
  fixedFields,
  fixedFieldsOrder,
  customFields,
  fastTrack,
  mode,
  onSubmit,
}: JobPageProps) {
  const t = useTranslations()
  const [activeTab, setActiveTab] = useState<"overview" | "application">("overview")
  const isPreview = mode === "preview"

  // Format locations for display
  const formatLocations = () => {
    if (!locations || locations.length === 0) return null
    return locations
      .map((loc) => {
        if (loc.isRemote) return t("common.remote")
        const parts = [loc.cityName, loc.countryName].filter(Boolean)
        return parts.length > 0 ? parts.join(", ") : null
      })
      .filter(Boolean)
      .join(" • ")
  }

  const locationDisplay = formatLocations()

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
    <div className="min-h-full bg-white">
      {/* Company Logo - Centered */}
      <div className="flex justify-center pt-6 pb-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
          <span className="text-xl font-bold text-purple-600">C</span>
        </div>
      </div>

      {/* Job Title - Centered */}
      <div className="px-6 pb-6 text-center">
        <Heading level={1} size="2xl" className="text-gray-900">
          {title || <span className="text-gray-300">{t("journeys.preview.jobTitle")}</span>}
        </Heading>
      </div>

      {/* Two-column layout */}
      <div className="mx-auto flex max-w-4xl px-6 pb-8">
        {/* Left Sidebar - Job Metadata */}
        <div className="w-48 flex-shrink-0 border-r border-gray-100 pr-6">
          <div className="divide-y divide-gray-100">
            {locationDisplay && (
              <div className="py-4 first:pt-0">
                <MetadataItem
                  label={t("journeys.preview.location")}
                  value={locationDisplay}
                  icon={<LocationPinIcon />}
                />
              </div>
            )}
            {departmentName && (
              <div className="py-4 first:pt-0">
                <MetadataItem
                  label={t("journeys.preview.department")}
                  value={departmentName}
                  icon={<BuildingIcon />}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Content - Tabs */}
        <div className="flex-1 pl-8">
          {/* Tab Navigation */}
          <div className="mb-6 flex gap-6 border-b border-gray-200">
            <TabButton active={activeTab === "overview"} onClick={() => setActiveTab("overview")}>
              {t("journeys.preview.overview")}
            </TabButton>
            <TabButton
              active={activeTab === "application"}
              onClick={() => setActiveTab("application")}
            >
              {t("journeys.preview.application")}
            </TabButton>
          </div>

          {/* Tab Content */}
          {activeTab === "overview" ? (
            <OverviewTab
              description={description}
              fastTrack={fastTrack}
              onApplyClick={() => setActiveTab("application")}
            />
          ) : (
            <ApplicationTab
              fixedFields={fixedFields}
              fixedFieldsOrder={fixedFieldsOrder}
              customFields={customFields}
              isPreview={isPreview}
              onSubmit={handleSubmit}
            />
          )}
        </div>
      </div>
    </div>
  )
}

// =============================================================================
// Metadata Item
// =============================================================================

interface MetadataItemProps {
  label: string
  value: string
  icon?: React.ReactNode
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

// Icons for metadata items
function LocationPinIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  )
}

function BuildingIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
      />
    </svg>
  )
}

// =============================================================================
// Tab Button
// =============================================================================

interface TabButtonProps {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}

function TabButton({ active, onClick, children }: TabButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative pb-3 text-sm font-medium transition-colors",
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
        <p className="text-sm font-medium text-gray-900">{t("journeys.preview.priorityReview")}</p>
        <p className="text-sm text-gray-600">{t("journeys.preview.humanReachOut")}</p>
      </div>
    </div>
  )
}

// =============================================================================
// Overview Tab
// =============================================================================

interface OverviewTabProps {
  description: string
  fastTrack: boolean
  onApplyClick: () => void
}

function OverviewTab({ description, fastTrack, onApplyClick }: OverviewTabProps) {
  const t = useTranslations()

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
          className="prose prose-sm prose-headings:text-gray-900 prose-headings:font-semibold prose-h2:text-base prose-h2:mt-4 prose-h2:mb-2 prose-h3:text-sm prose-h3:mt-3 prose-h3:mb-1.5 prose-p:my-2 prose-p:leading-relaxed prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5 prose-a:text-purple-600 prose-a:no-underline hover:prose-a:underline max-w-none text-gray-600"
          dangerouslySetInnerHTML={{ __html: description }}
        />
      ) : (
        <p className="text-sm text-gray-400 italic">{t("journeys.preview.emptyDescription")}</p>
      )}

      {/* Apply Button - Always at the bottom */}
      <div className="mt-8 border-t border-gray-100 pt-6">
        <Button
          type="button"
          onClick={onApplyClick}
          className="w-full rounded-lg bg-gray-900 py-3 text-white hover:bg-gray-800"
        >
          {t("journeys.preview.applyForJob")}
        </Button>
      </div>
    </div>
  )
}

// =============================================================================
// Application Tab
// =============================================================================

interface ApplicationTabProps {
  fixedFields: JobPageProps["fixedFields"]
  fixedFieldsOrder: FixedFieldKey[]
  customFields: CustomFieldFormState[]
  isPreview: boolean
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
}

function ApplicationTab({
  fixedFields,
  fixedFieldsOrder,
  customFields,
  isPreview,
  onSubmit,
}: ApplicationTabProps) {
  const t = useTranslations()

  const fieldLabels: Record<FixedFieldKey, string> = {
    name: t("journeys.preview.fields.name"),
    email: t("journeys.preview.fields.email"),
    cv: t("journeys.preview.fields.cv"),
    phone: t("journeys.preview.fields.phone"),
  }

  const enabledFixedFields = fixedFieldsOrder
    .filter((key) => fixedFields[key].enabled)
    .map((key) => ({
      key,
      label: fieldLabels[key],
      required: fixedFields[key].required,
    }))

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* Fixed Fields */}
      {enabledFixedFields.map((field) =>
        field.key === "cv" ? (
          <CVUploadField
            key={field.key}
            label={field.label}
            required={field.required}
            disabled={isPreview}
          />
        ) : (
          <FormField
            key={field.key}
            name={field.key}
            label={field.label}
            required={field.required}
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
            isPreview && "cursor-not-allowed"
          )}
        >
          {t("journeys.preview.submitApplication")}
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
  name: string
  label: string
  required: boolean
  placeholder?: string
  type?: "text" | "textarea"
  disabled: boolean
}

function FormField({
  name,
  label,
  required,
  placeholder,
  type = "text",
  disabled,
}: FormFieldProps) {
  const baseClasses = "w-full text-sm border border-gray-300 rounded-lg bg-white"
  const disabledClasses = disabled ? "text-gray-400" : "text-gray-900"

  return (
    <div>
      <Label htmlFor={name} className="mb-2 block text-sm font-medium text-gray-900">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </Label>
      {type === "textarea" ? (
        disabled ? (
          <div className={cn(baseClasses, disabledClasses, "h-24 px-4 py-3")}>{placeholder}</div>
        ) : (
          <textarea
            id={name}
            name={name}
            required={required}
            placeholder={placeholder}
            className={cn(baseClasses, "h-24 px-4 py-3")}
          />
        )
      ) : disabled ? (
        <div className={cn(baseClasses, disabledClasses, "flex h-12 items-center px-4 py-3")}>
          {placeholder || "Type here..."}
        </div>
      ) : (
        <input
          id={name}
          name={name}
          type={name === "email" ? "email" : "text"}
          required={required}
          placeholder={placeholder}
          className={cn(baseClasses, "h-12 px-4 py-3")}
        />
      )}
    </div>
  )
}

// =============================================================================
// CV Upload Field
// =============================================================================

interface CVUploadFieldProps {
  label: string
  required: boolean
  disabled: boolean
}

function CVUploadField({ label, required, disabled }: CVUploadFieldProps) {
  const t = useTranslations()

  return (
    <div>
      <Label htmlFor="cv" className="mb-2 block text-sm font-medium text-gray-900">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </Label>
      {disabled ? (
        <div className="w-full rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 p-6">
          <div className="flex flex-col items-center justify-center text-center">
            <svg
              className="mb-3 h-10 w-10 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-sm text-gray-500">{t("journeys.preview.uploadCV")}</p>
            <p className="mt-1 text-xs text-gray-400">{t("journeys.preview.cvFormats")}</p>
          </div>
        </div>
      ) : (
        <div className="w-full cursor-pointer rounded-lg border-2 border-dashed border-gray-300 bg-white p-6 transition-colors hover:border-gray-400 hover:bg-gray-50/50">
          <label
            htmlFor="cv"
            className="flex cursor-pointer flex-col items-center justify-center text-center"
          >
            <svg
              className="mb-3 h-10 w-10 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="text-sm text-gray-600">{t("journeys.preview.uploadCV")}</p>
            <p className="mt-1 text-xs text-gray-400">{t("journeys.preview.cvFormats")}</p>
            <input
              id="cv"
              name="cv"
              type="file"
              accept=".pdf,.doc,.docx"
              required={required}
              className="sr-only"
            />
          </label>
        </div>
      )}
    </div>
  )
}

interface CustomFormFieldProps {
  field: CustomFieldFormState
  disabled: boolean
}

function CustomFormField({ field, disabled }: CustomFormFieldProps) {
  const t = useTranslations()
  const label = field.label || t("journeys.preview.untitledField")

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

    case "RADIO":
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
                    "rounded-lg border px-5 py-2.5 text-sm transition-colors",
                    disabled
                      ? idx === 0
                        ? "border-gray-900 bg-white text-gray-900"
                        : "border-gray-300 bg-white text-gray-600"
                      : "cursor-pointer border-gray-300 bg-white text-gray-600 hover:border-gray-400"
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
                  {option.label || t("journeys.preview.option", { n: idx + 1 })}
                </label>
              ))
            ) : (
              <span className="text-xs text-gray-400 italic">
                {t("journeys.preview.noOptions")}
              </span>
            )}
          </div>
        </div>
      )

    case "DROPDOWN":
      return (
        <div>
          <Label htmlFor={field.id} className="mb-2 block text-sm font-medium text-gray-900">
            {label}
            {field.required && <span className="ml-0.5 text-red-500">*</span>}
          </Label>
          {disabled ? (
            <div className="flex h-12 w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-400">
              <span>{field.options[0]?.label || t("journeys.preview.selectOption")}</span>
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
              className="h-12 w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm"
            >
              <option value="">{t("journeys.preview.selectOption")}</option>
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
