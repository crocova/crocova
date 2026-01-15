"use client"

import { Suspense, useCallback, useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type { AffectedJobDto } from "@crocova/types"

import { AffectedJobsConfirmationModal } from "@/components/ui-v3/organisms/affected-jobs-confirmation-modal"
import {
  JobQuestionGroupFormTemplate,
  type JobQuestionGroupFormErrors,
  type JobQuestionGroupFormState,
  type QuestionItemFormState,
} from "@/components/ui-v3/templates/job-question-group-form-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"

function EditJobQuestionGroupContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const groupId = routeParams.groupId as string
  const { currentOrganization } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Form state
  const [formState, setFormState] = useState<JobQuestionGroupFormState>({
    name: "",
    description: "",
    questions: [],
  })
  const [originalState, setOriginalState] = useState<JobQuestionGroupFormState | null>(null)
  const [errors, setErrors] = useState<JobQuestionGroupFormErrors>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // Confirmation modal state
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [affectedJobs, setAffectedJobs] = useState<AffectedJobDto[]>([])
  const [isLoadingAffectedJobs, setIsLoadingAffectedJobs] = useState(false)

  // Calculate dirty state
  const isDirty = useMemo(() => {
    if (!originalState) return false
    return (
      formState.name !== originalState.name ||
      formState.description !== originalState.description ||
      JSON.stringify(formState.questions) !== JSON.stringify(originalState.questions)
    )
  }, [formState, originalState])

  // Fetch existing group data
  const fetchGroup = useCallback(async () => {
    if (!currentOrganization || !groupId) return

    try {
      setIsLoading(true)
      const group = await apiClient.getJobQuestionGroup(currentOrganization.id, groupId)

      // Transform the API response to form state
      const questions: QuestionItemFormState[] = (group.questions || []).map((q, idx) => ({
        id: q.id || `q-${idx}`,
        type: q.type as "TEXT" | "TEXTAREA" | "RADIO" | "DROPDOWN",
        label: q.label || "",
        placeholder: q.placeholder || "",
        required: q.required || false,
        options: (q.options || []).map((opt, optIdx) => ({
          id: opt.id || `opt-${optIdx}`,
          label: opt.label || "",
          value: opt.value || "",
          order: opt.order ?? optIdx,
        })),
        order: q.order ?? idx,
      }))

      const newFormState: JobQuestionGroupFormState = {
        name: group.name,
        description: group.description || "",
        questions,
      }
      setFormState(newFormState)
      setOriginalState(newFormState)
    } catch (error) {
      console.error("Failed to fetch question group:", error)
      notify.error(t("jobQuestions.notifications.fetchFailed"))
      router.back()
    } finally {
      setIsLoading(false)
    }
  }, [currentOrganization, groupId, notify, router, t])

  useEffect(() => {
    fetchGroup()
  }, [fetchGroup])

  // Handler functions
  const handleFieldChange = (field: "name" | "description", value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }))
    if (errors[field as keyof JobQuestionGroupFormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleQuestionsChange = (questions: QuestionItemFormState[]) => {
    setFormState((prev) => ({ ...prev, questions }))
    if (questions.length > 0 && errors.questions) {
      setErrors((prev) => ({ ...prev, questions: undefined }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: { name?: string; questions?: string } = {}

    if (!formState.name.trim()) {
      newErrors.name = t("jobQuestions.validation.nameRequired")
    }

    if (formState.questions.length === 0) {
      newErrors.questions = t("jobQuestions.validation.questionsRequired")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Open confirmation modal and fetch affected jobs
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm() || !currentOrganization) return

    // Fetch affected jobs and show confirmation modal
    setIsLoadingAffectedJobs(true)
    setShowConfirmModal(true)
    try {
      const response = await apiClient.getJobQuestionGroupAffectedJobs(
        currentOrganization.id,
        groupId
      )
      setAffectedJobs(response.jobs)
    } catch (error) {
      console.error("Failed to fetch affected jobs:", error)
      notify.error(t("jobQuestions.notifications.fetchAffectedJobsFailed"))
      // Still show modal even if fetch fails, just with empty list
      setAffectedJobs([])
    } finally {
      setIsLoadingAffectedJobs(false)
    }
  }

  // Actually save the question group
  const handleConfirmSave = async () => {
    if (!currentOrganization) return

    setIsSaving(true)
    try {
      await apiClient.updateJobQuestionGroup(currentOrganization.id, groupId, {
        name: formState.name.trim(),
        description: formState.description.trim() || undefined,
        questions: formState.questions.map((q) => ({
          id: q.id,
          type: q.type,
          label: q.label,
          placeholder: q.placeholder || undefined,
          required: q.required,
          options: q.options.map((opt, idx) => ({
            id: opt.id,
            label: opt.label,
            value: opt.value,
            order: idx,
          })),
          order: q.order,
        })),
      })

      notify.success(t("jobQuestions.notifications.updated"))
      setShowConfirmModal(false)
      router.push(`/${locale}/dashboard/job-questions?highlight=${groupId}`)
    } catch (error) {
      console.error("Failed to update question group:", error)
      notify.error(t("jobQuestions.notifications.updateFailed"))
    } finally {
      setIsSaving(false)
    }
  }

  const handleCloseConfirmModal = () => {
    if (!isSaving) {
      setShowConfirmModal(false)
    }
  }

  const handleCancel = () => {
    router.back()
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

  return (
    <>
      <JobQuestionGroupFormTemplate
        mode="edit"
        groupId={groupId}
        formState={formState}
        errors={errors}
        isLoading={isLoading}
        isSaving={isSaving}
        isDirty={isDirty}
        onFieldChange={handleFieldChange}
        onQuestionsChange={handleQuestionsChange}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />

      <AffectedJobsConfirmationModal
        isOpen={showConfirmModal}
        onClose={handleCloseConfirmModal}
        onConfirm={handleConfirmSave}
        jobs={affectedJobs}
        isLoading={isLoadingAffectedJobs}
        isSaving={isSaving}
      />
    </>
  )
}

export function EditJobQuestionGroupClient() {
  return (
    <Suspense fallback={null}>
      <EditJobQuestionGroupContent />
    </Suspense>
  )
}
