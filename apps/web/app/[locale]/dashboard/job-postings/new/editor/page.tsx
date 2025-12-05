"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"

import { arrayMove } from "@dnd-kit/sortable"

import type { CreateJobPostingLocationDto } from "@crocova/types"

import { JobPostingFormTemplate } from "@/components/ui-v3/templates"
import { useOrganization } from "@/contexts/organization"
import { useAutoCollapseSidebar } from "@/hooks/use-auto-collapse-sidebar"
import { useCustomFieldsBuilder } from "@/hooks/use-custom-fields-builder"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { getTemplateById } from "@/lib/templates/job-posting-templates"
import { cn } from "@/lib/utils"
import {
  initialJobPostingFormState,
  toCustomFieldDto,
  type FixedFieldKey,
  type JobPostingFormErrors,
  type JobPostingFormState,
  type PreviewLayout,
} from "@/types/job-posting"

export default function NewJobPostingEditorPage() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const locale = params.locale as string
  const templateId = searchParams.get("template")
  const { currentOrganization } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Entry animation state
  const [isVisible, setIsVisible] = useState(false)
  const [entryAnimationComplete, setEntryAnimationComplete] = useState(false)

  // Collapse sidebar ONLY after entry animation completes (event-driven, no delays)
  useAutoCollapseSidebar(entryAnimationComplete)

  // Initialize form state with template if provided
  const [formState, setFormState] = useState<JobPostingFormState>(() => {
    const template = templateId && templateId !== "blank" ? getTemplateById(templateId) : null
    if (template) {
      return {
        ...initialJobPostingFormState,
        title: template.name,
        description: template.content.description,
      }
    }
    return initialJobPostingFormState
  })

  const [errors, setErrors] = useState<JobPostingFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)

  // Trigger entry animation after mount
  useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true)
      })
    })
  }, [])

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
  } = useCustomFieldsBuilder()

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

  // Handler for locations change
  const handleLocationsChange = useCallback((locations: CreateJobPostingLocationDto[]) => {
    setFormState((prev) => ({ ...prev, locations }))
  }, [])

  // Validation
  const validateForm = (): boolean => {
    const newErrors: JobPostingFormErrors = {}
    let firstErrorField: string | null = null

    if (!formState.title.trim()) {
      newErrors.title = t("jobPostings.form.validation.titleRequired")
      if (!firstErrorField) firstErrorField = "title"
    }

    if (!formState.description.trim() || formState.description === "<p></p>") {
      newErrors.description = t("jobPostings.form.validation.descriptionRequired")
      if (!firstErrorField) firstErrorField = "description"
    }

    if (!formState.departmentId) {
      newErrors.department = t("jobPostings.form.validation.departmentRequired")
      if (!firstErrorField) firstErrorField = "department"
    }

    if (formState.locations.length === 0) {
      newErrors.locations = t("jobPostings.form.validation.locationRequired")
      if (!firstErrorField) firstErrorField = "locations"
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

    const hasErrors = Object.keys(newErrors).length > 0

    if (hasErrors) {
      // Show notification
      notify.error(t("jobPostings.form.validation.requiredFieldsMissing"))

      // Scroll to first error field
      if (firstErrorField) {
        setTimeout(() => {
          const element = document.querySelector(`[data-field="${firstErrorField}"]`)
          element?.scrollIntoView({ behavior: "smooth", block: "center" })
        }, 100)
      }
    }

    return !hasErrors
  }

  // Submit handler
  const handleSubmit = async () => {
    if (!validateForm() || !currentOrganization) return

    setIsSubmitting(true)

    try {
      const newJobPosting = await apiClient.createJobPosting(currentOrganization.id, {
        title: formState.title,
        description: formState.description,
        internalNotes: formState.internalNotes || undefined,
        departmentId: formState.departmentId || undefined,
        locations: formState.locations,
        fixedFields: formState.fixedFields,
        fixedFieldsOrder: formState.fixedFieldsOrder,
        customFields: customFields.map((field, index) => toCustomFieldDto(field, index)),
        previewLayout: formState.previewLayout === "classic" ? "CLASSIC" : "MODERN",
        fastTrack: formState.fastTrack,
      })

      // Navigate to edit page (shows Draft badge + Publish button)
      router.replace(`/${locale}/dashboard/job-postings/${newJobPosting.id}`)
    } catch (error) {
      console.error("Failed to create job posting:", error)
      notify.error(t("jobPostings.form.validation.submitFailed"))
      setIsSubmitting(false)
    }
  }

  // Publish handler - creates and immediately publishes
  const handlePublish = async () => {
    if (!validateForm() || !currentOrganization) return

    setIsPublishing(true)

    try {
      // Create the job posting first
      const newJobPosting = await apiClient.createJobPosting(currentOrganization.id, {
        title: formState.title,
        description: formState.description,
        internalNotes: formState.internalNotes || undefined,
        departmentId: formState.departmentId || undefined,
        locations: formState.locations,
        fixedFields: formState.fixedFields,
        fixedFieldsOrder: formState.fixedFieldsOrder,
        customFields: customFields.map((field, index) => toCustomFieldDto(field, index)),
        previewLayout: formState.previewLayout === "classic" ? "CLASSIC" : "MODERN",
        fastTrack: formState.fastTrack,
      })

      // Immediately publish it
      await apiClient.updateJobPosting(currentOrganization.id, newJobPosting.id, {
        status: "PUBLISHED",
      })

      notify.success(t("jobPostings.actions.publishSuccess"))
      router.replace(`/${locale}/dashboard/job-postings/${newJobPosting.id}`)
    } catch (error) {
      console.error("Failed to create and publish job posting:", error)
      notify.error(t("jobPostings.form.validation.submitFailed"))
      setIsPublishing(false)
    }
  }

  // Cancel handler
  const handleCancel = () => {
    router.push(`/${locale}/dashboard/job-postings`)
  }

  // Handle entry animation completion (event-driven sequencing)
  const handleTransitionEnd = useCallback(
    (e: React.TransitionEvent) => {
      // Only respond to opacity to avoid double-fire from transform
      if (e.propertyName === "opacity" && !entryAnimationComplete) {
        setEntryAnimationComplete(true)
      }
    },
    [entryAnimationComplete]
  )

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

  return (
    <div
      onTransitionEnd={handleTransitionEnd}
      className={cn(
        "transition-all duration-300 ease-out",
        isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      )}
    >
      <JobPostingFormTemplate
        mode="create"
        formState={formState}
        customFields={customFields}
        errors={errors}
        isSubmitting={isSubmitting}
        onTitleChange={(value) => updateFormField("title", value)}
        onDepartmentChange={(id, name) => {
          updateFormField("departmentId", id)
          updateFormField("departmentName", name)
        }}
        onLocationsChange={handleLocationsChange}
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
        onPublish={handlePublish}
        isPublishing={isPublishing}
      />
    </div>
  )
}
