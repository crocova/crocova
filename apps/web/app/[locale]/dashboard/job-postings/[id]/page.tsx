"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { arrayMove } from "@dnd-kit/sortable"

import { JobPostingFormTemplate } from "@/components/ui-v3/templates"
import { useOrganization } from "@/contexts/organization"
import { useCustomFieldsBuilder } from "@/hooks/use-custom-fields-builder"
import { useTranslations } from "@/lib/i18n"
import { getMockJobPostingById } from "@/lib/mock-data/job-postings"
import {
  initialJobPostingFormState,
  toCustomFieldFormState,
  type FixedFieldKey,
  type JobPostingFormErrors,
  type JobPostingFormState,
  type PreviewLayout,
} from "@/types/job-posting"

export default function EditJobPostingPage() {
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const jobPostingId = params.id as string
  const { currentOrganization } = useOrganization()
  const t = useTranslations()

  // Loading state
  const [isLoadingJobPosting, setIsLoadingJobPosting] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // Form state
  const [formState, setFormState] = useState<JobPostingFormState>(initialJobPostingFormState)
  const [errors, setErrors] = useState<JobPostingFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Custom fields builder
  const {
    fields: customFields,
    addField,
    updateField,
    deleteField,
    reorderFields,
    addOption,
    updateOption,
    deleteOption,
    reorderOptions,
    setFields,
  } = useCustomFieldsBuilder()

  // Load job posting data
  useEffect(() => {
    if (!jobPostingId) return

    setIsLoadingJobPosting(true)

    // Simulate API call
    const timer = setTimeout(() => {
      const jobPosting = getMockJobPostingById(jobPostingId)

      if (!jobPosting) {
        setNotFound(true)
        setIsLoadingJobPosting(false)
        return
      }

      // Set form state
      setFormState({
        title: jobPosting.title,
        description: jobPosting.description,
        internalNotes: jobPosting.internalNotes || "",
        status: jobPosting.status,
        department: jobPosting.department || "",
        location: jobPosting.location || "",
        fixedFields: jobPosting.fixedFields,
        fixedFieldsOrder: jobPosting.fixedFieldsOrder || ["name", "email", "cv", "phone"],
        customFields: [], // Managed separately
        previewLayout: jobPosting.previewLayout || "classic",
        fastTrack: jobPosting.fastTrack || false,
      })

      // Set custom fields
      setFields(jobPosting.customFields.map(toCustomFieldFormState))

      setIsLoadingJobPosting(false)
    }, 500)

    return () => clearTimeout(timer)
  }, [jobPostingId, setFields])

  // Field update helpers
  const updateFormField = useCallback(
    <K extends keyof JobPostingFormState>(field: K, value: JobPostingFormState[K]) => {
      setFormState((prev) => ({ ...prev, [field]: value }))
      // Clear error when field is updated
      if (errors[field as keyof JobPostingFormErrors]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }))
      }
    },
    [errors]
  )

  // Fixed field update
  const handleFixedFieldChange = useCallback(
    (field: FixedFieldKey, updates: { enabled?: boolean; required?: boolean }) => {
      setFormState((prev) => ({
        ...prev,
        fixedFields: {
          ...prev.fixedFields,
          [field]: { ...prev.fixedFields[field], ...updates },
        },
      }))
    },
    []
  )

  // Reorder fixed fields
  const handleReorderFixedFields = useCallback((activeId: string, overId: string) => {
    setFormState((prev) => {
      const oldIndex = prev.fixedFieldsOrder.indexOf(activeId as FixedFieldKey)
      const newIndex = prev.fixedFieldsOrder.indexOf(overId as FixedFieldKey)
      return {
        ...prev,
        fixedFieldsOrder: arrayMove(prev.fixedFieldsOrder, oldIndex, newIndex),
      }
    })
  }, [])

  // Fast track toggle - when enabled, force phone to be enabled and required
  const handleFastTrackChange = useCallback((enabled: boolean) => {
    setFormState((prev) => ({
      ...prev,
      fastTrack: enabled,
      fixedFields: {
        ...prev.fixedFields,
        phone: enabled ? { enabled: true, required: true } : prev.fixedFields.phone,
      },
    }))
  }, [])

  // Validation
  const validateForm = (): boolean => {
    const newErrors: JobPostingFormErrors = {}

    if (!formState.title.trim()) {
      newErrors.title = t("jobPostings.form.validation.titleRequired")
    }

    if (!formState.description.trim() || formState.description === "<p></p>") {
      newErrors.description = t("jobPostings.form.validation.descriptionRequired")
    }

    // Validate custom fields
    const customFieldErrors: Record<string, { label?: string; options?: string }> = {}
    customFields.forEach((field) => {
      const fieldErrors: { label?: string; options?: string } = {}

      if (!field.label.trim()) {
        fieldErrors.label = t("jobPostings.form.validation.fieldLabelRequired")
      }

      if (
        (field.type === "RADIO" || field.type === "DROPDOWN") &&
        field.options.every((opt) => !opt.label.trim())
      ) {
        fieldErrors.options = t("jobPostings.form.validation.optionsRequired")
      }

      if (Object.keys(fieldErrors).length > 0) {
        customFieldErrors[field.id] = fieldErrors
      }
    })

    if (Object.keys(customFieldErrors).length > 0) {
      newErrors.customFields = customFieldErrors
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Submit handler
  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Log the data that would be sent to the API
    console.log("Updating job posting:", {
      id: jobPostingId,
      ...formState,
      customFields: customFields.map((field, index) => ({
        ...field,
        order: index,
      })),
    })

    // Navigate back to list
    router.push(`/${locale}/dashboard/job-postings`)
  }

  // Cancel handler
  const handleCancel = () => {
    router.push(`/${locale}/dashboard/job-postings`)
  }

  // No organization state
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">
            {t("dashboard.noOrganization")}
          </h2>
          <p className="text-gray-600">{t("dashboard.createOrgToStart")}</p>
        </div>
      </div>
    )
  }

  // Not found state
  if (notFound) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">
            {t("jobPostings.notFound.title")}
          </h2>
          <p className="mb-4 text-gray-600">{t("jobPostings.notFound.description")}</p>
          <button
            onClick={() => router.push(`/${locale}/dashboard/job-postings`)}
            className="font-medium text-purple-600 hover:text-purple-700"
          >
            {t("jobPostings.notFound.backToList")}
          </button>
        </div>
      </div>
    )
  }

  // Loading state
  if (isLoadingJobPosting) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-purple-600" />
          <p className="text-gray-600">{t("jobPostings.loading")}</p>
        </div>
      </div>
    )
  }

  return (
    <JobPostingFormTemplate
      mode="edit"
      jobPostingId={jobPostingId}
      formState={formState}
      customFields={customFields}
      errors={errors}
      isSubmitting={isSubmitting}
      onTitleChange={(value) => updateFormField("title", value)}
      onDepartmentChange={(value) => updateFormField("department", value)}
      onLocationChange={(value) => updateFormField("location", value)}
      onDescriptionChange={(value) => updateFormField("description", value)}
      onInternalNotesChange={(value) => updateFormField("internalNotes", value)}
      onFixedFieldChange={handleFixedFieldChange}
      onReorderFixedFields={handleReorderFixedFields}
      onAddField={addField}
      onUpdateField={updateField}
      onDeleteField={deleteField}
      onReorderFields={reorderFields}
      onAddOption={addOption}
      onUpdateOption={updateOption}
      onDeleteOption={deleteOption}
      onReorderOptions={reorderOptions}
      onPreviewLayoutChange={(value: PreviewLayout) => updateFormField("previewLayout", value)}
      onFastTrackChange={handleFastTrackChange}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  )
}
