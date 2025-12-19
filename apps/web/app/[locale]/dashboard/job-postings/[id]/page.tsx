"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { arrayMove } from "@dnd-kit/sortable"

import type { CreateJobPostingLocationDto, JobPostingStatus } from "@crocova/types"

import { JobPostingEditSkeletonTemplate } from "@/components/ui-v3/templates/job-posting-edit-skeleton-template"
import { JobPostingFormTemplate } from "@/components/ui-v3/templates/job-posting-form-template"
import { useOrganization } from "@/contexts/organization"
import { useAutoCollapseSidebar } from "@/hooks/use-auto-collapse-sidebar"
import { useCustomFieldsBuilder } from "@/hooks/use-custom-fields-builder"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import {
  initialJobPostingFormState,
  toCustomFieldDto,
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
  const notify = useNotification()

  // Entry animation state
  const [isVisible, setIsVisible] = useState(false)
  const [entryAnimationComplete, setEntryAnimationComplete] = useState(false)

  // Collapse sidebar ONLY after entry animation completes (event-driven, no delays)
  useAutoCollapseSidebar(entryAnimationComplete)

  // Loading state
  const [isLoadingJobPosting, setIsLoadingJobPosting] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // Form state
  const [formState, setFormState] = useState<JobPostingFormState>(initialJobPostingFormState)
  const [errors, setErrors] = useState<JobPostingFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isChangingStatus, setIsChangingStatus] = useState(false)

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

  // Trigger entry animation after mount
  useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true)
      })
    })
  }, [])

  // Load job posting data
  useEffect(() => {
    if (!jobPostingId || !currentOrganization) return

    async function fetchJobPosting() {
      setIsLoadingJobPosting(true)

      try {
        const jobPosting = await apiClient.getJobPosting(currentOrganization!.id, jobPostingId)

        // Set form state
        const defaultFixedFields = {
          name: { enabled: true, required: true },
          email: { enabled: true, required: true },
          cv: { enabled: true, required: true },
          phone: { enabled: false, required: false },
        }
        const fixedFields = {
          name: jobPosting.fixedFields?.name || defaultFixedFields.name,
          email: jobPosting.fixedFields?.email || defaultFixedFields.email,
          cv: jobPosting.fixedFields?.cv || defaultFixedFields.cv,
          phone: jobPosting.fixedFields?.phone || defaultFixedFields.phone,
        }

        setFormState({
          title: jobPosting.title,
          description: jobPosting.description,
          internalNotes: jobPosting.internalNotes || "",
          status: jobPosting.status,
          departmentId: jobPosting.department?.id || null,
          departmentName: jobPosting.department?.name,
          locations: jobPosting.locations.map((loc) => ({
            countryId: loc.countryId,
            cityId: loc.cityId ?? undefined,
            isRemote: loc.isRemote ?? false,
            cityName: loc.cityName ?? undefined,
            countryName: loc.countryName ?? undefined,
          })),
          fixedFields,
          fixedFieldsOrder: (jobPosting.fixedFieldsOrder || [
            "name",
            "email",
            "cv",
            "phone",
          ]) as FixedFieldKey[],
          customFields: [], // Managed separately
          previewLayout: jobPosting.previewLayout === "MODERN" ? "modern" : "classic",
          fastTrack: jobPosting.fastTrack || false,
        })

        // Set custom fields
        if (jobPosting.customFields) {
          setFields(jobPosting.customFields.map(toCustomFieldFormState))
        }

        setIsLoadingJobPosting(false)
      } catch {
        setNotFound(true)
        setIsLoadingJobPosting(false)
      }
    }

    fetchJobPosting()
  }, [jobPostingId, currentOrganization, setFields])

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
      await apiClient.updateJobPosting(currentOrganization.id, jobPostingId, {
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

      // Navigate back to list
      router.push(`/${locale}/dashboard/job-postings`)
    } catch (error) {
      console.error("Failed to update job posting:", error)
      notify.error(t("notifications.saveFailed"))
      setIsSubmitting(false)
    }
  }

  // Cancel handler
  const handleCancel = () => {
    router.push(`/${locale}/dashboard/job-postings`)
  }

  // Status change handler
  const handleStatusChange = async (newStatus: JobPostingStatus) => {
    if (!currentOrganization) return

    setIsChangingStatus(true)
    try {
      await apiClient.updateJobPosting(currentOrganization.id, jobPostingId, {
        status: newStatus,
      })

      // Show appropriate success message based on new status
      if (newStatus === "PUBLISHED") {
        notify.success(t("jobPostings.actions.publishSuccess"))
        // Redirect to job postings list after publishing
        router.push(`/${locale}/dashboard/job-postings`)
      } else if (newStatus === "CLOSED") {
        setFormState((prev) => ({ ...prev, status: newStatus }))
        notify.success(t("jobPostings.actions.closedSuccess"))
      } else {
        setFormState((prev) => ({ ...prev, status: newStatus }))
      }
    } catch (error) {
      console.error("Failed to change status:", error)
      notify.error(t("notifications.updateFailed"))
    } finally {
      setIsChangingStatus(false)
    }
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

  return (
    <div
      onTransitionEnd={handleTransitionEnd}
      className={cn(
        "transition-all duration-300 ease-out",
        isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      )}
    >
      {isLoadingJobPosting ? (
        <JobPostingEditSkeletonTemplate />
      ) : (
        <JobPostingFormTemplate
          mode="edit"
          jobPostingId={jobPostingId}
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
          status={formState.status}
          onStatusChange={handleStatusChange}
          isChangingStatus={isChangingStatus}
        />
      )}
    </div>
  )
}
