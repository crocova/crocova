"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { arrayMove } from "@dnd-kit/sortable"

import type { CreateJobPostingLocationDto, JobPostingStatus } from "@crocova/types"

import { JobPostingEditSkeletonTemplate } from "@/components/ui-v3/templates/job-posting-edit-skeleton-template"
import { JobPostingFormTemplate } from "@/components/ui-v3/templates/job-posting-form-template"
import { useOrganization } from "@/contexts/organization"
import { useAutoCollapseSidebar } from "@/hooks/use-auto-collapse-sidebar"
import { useNotification } from "@/hooks/use-notification"
import { useSortableFormItems } from "@/hooks/use-sortable-form-items"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import {
  handleValidationErrors,
  validateJobPostingForm,
} from "@/lib/validation/job-posting-validation"
import {
  initialJobPostingFormState,
  toCustomFieldDto,
  toCustomFieldFormState,
  toQuestionGroupReferenceFormState,
  toQuestionGroupReferenceInputDto,
  toSortableItems,
  type FixedFieldKey,
  type JobPostingFormErrors,
  type JobPostingFormState,
  type PreviewLayout,
  type QuestionGroupReferenceFormState,
  type SortableFormItem,
} from "@/types/job-posting"

export function EditJobPostingClient() {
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

  // Server state (for dirty state comparison)
  const [serverFormState, setServerFormState] = useState<JobPostingFormState | null>(null)
  const [serverSortableItems, setServerSortableItems] = useState<SortableFormItem[]>([])

  // Unified sortable form items (custom fields + question group references)
  const {
    items: sortableItems,
    customFields,
    questionGroupReferences,
    addCustomField,
    updateCustomField,
    addQuestionGroupRefs,
    deleteItem,
    reorderItems,
    setItems,
    addOption,
    updateOption,
    deleteOption,
    reorderOptions,
  } = useSortableFormItems()

  // Trigger entry animation after mount
  useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true)
      })
    })
  }, [])

  // Fetch job posting data (extracted as callback for reuse with onRestore)
  const fetchJobPosting = useCallback(async () => {
    if (!jobPostingId || !currentOrganization) return

    setIsLoadingJobPosting(true)

    try {
      const jobPosting = await apiClient.getJobPosting(currentOrganization.id, jobPostingId)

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

      // Build form state object
      const newFormState: JobPostingFormState = {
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
        customFields: [], // Managed by sortable items
        questionGroupReferences: [], // Managed by sortable items
        previewLayout: jobPosting.previewLayout === "MODERN" ? "modern" : "classic",
        fastTrack: jobPosting.fastTrack || false,
      }

      // Convert API data to sortable items
      const loadedCustomFields = (jobPosting.customFields || []).map(toCustomFieldFormState)
      const loadedReferences = (jobPosting.questionGroupReferences || []).map(
        toQuestionGroupReferenceFormState
      )
      const items = toSortableItems(loadedCustomFields, loadedReferences)

      // Set both form state and server state (for dirty comparison)
      setFormState(newFormState)
      setServerFormState(newFormState)
      setItems(items)
      setServerSortableItems(items)

      setIsLoadingJobPosting(false)
    } catch {
      setNotFound(true)
      setIsLoadingJobPosting(false)
    }
  }, [jobPostingId, currentOrganization, setItems])

  // Load job posting data on mount
  useEffect(() => {
    fetchJobPosting()
  }, [fetchJobPosting])

  // Calculate dirty state (whether form has unsaved changes)
  const isDirty = useMemo(() => {
    if (!serverFormState) return false

    // Compare basic fields
    if (formState.title !== serverFormState.title) return true
    if (formState.description !== serverFormState.description) return true
    if (formState.internalNotes !== serverFormState.internalNotes) return true
    if (formState.departmentId !== serverFormState.departmentId) return true
    if (formState.previewLayout !== serverFormState.previewLayout) return true
    if (formState.fastTrack !== serverFormState.fastTrack) return true

    // Compare locations (array)
    if (JSON.stringify(formState.locations) !== JSON.stringify(serverFormState.locations))
      return true

    // Compare fixed fields
    if (JSON.stringify(formState.fixedFields) !== JSON.stringify(serverFormState.fixedFields))
      return true
    if (
      JSON.stringify(formState.fixedFieldsOrder) !==
      JSON.stringify(serverFormState.fixedFieldsOrder)
    )
      return true

    // Compare sortable items (custom fields + question group refs)
    if (JSON.stringify(sortableItems) !== JSON.stringify(serverSortableItems)) return true

    return false
  }, [formState, serverFormState, sortableItems, serverSortableItems])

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

  // Handler for importing question group references
  const handleImportReferences = useCallback(
    (newReferences: QuestionGroupReferenceFormState[]) => {
      addQuestionGroupRefs(newReferences)
    },
    [addQuestionGroupRefs]
  )

  // Validation
  const validateForm = (): boolean => {
    const result = validateJobPostingForm(formState, customFields, t)
    return handleValidationErrors(result, setErrors, notify, t)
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
        questionGroupReferences: questionGroupReferences.map(toQuestionGroupReferenceInputDto),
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
          sortableItems={sortableItems}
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
          onAddField={addCustomField}
          onUpdateField={updateCustomField}
          onDeleteItem={deleteItem}
          onReorderItems={reorderItems}
          onAddOption={addOption}
          onUpdateOption={updateOption}
          onDeleteOption={deleteOption}
          onReorderOptions={reorderOptions}
          onImportReferences={handleImportReferences}
          onPreviewLayoutChange={(value: PreviewLayout) => updateFormField("previewLayout", value)}
          onFastTrackChange={handleFastTrackChange}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          status={formState.status}
          onStatusChange={handleStatusChange}
          isChangingStatus={isChangingStatus}
          isDirty={isDirty}
          versionHistoryConfig={{
            label: t("jobPostings.versionHistory.label"),
            title: t("jobPostings.versionHistory.title"),
            organizationId: currentOrganization.id,
            jobPostingId: jobPostingId,
            onRestore: fetchJobPosting,
          }}
        />
      )}
    </div>
  )
}
