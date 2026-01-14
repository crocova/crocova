"use client"

import { Suspense, useState } from "react"
import { useParams, useRouter } from "next/navigation"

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

const initialFormState: JobQuestionGroupFormState = {
  name: "",
  description: "",
  questions: [],
}

function NewJobQuestionGroupContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const { currentOrganization } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Form state
  const [formState, setFormState] = useState<JobQuestionGroupFormState>(initialFormState)
  const [errors, setErrors] = useState<JobQuestionGroupFormErrors>({})
  const [isSaving, setIsSaving] = useState(false)

  // Handler functions
  const handleFieldChange = (field: "name" | "description", value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }))
    // Clear error when field is changed
    if (errors[field as keyof JobQuestionGroupFormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleQuestionsChange = (questions: QuestionItemFormState[]) => {
    setFormState((prev) => ({ ...prev, questions }))
    // Clear questions error when questions are added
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm() || !currentOrganization) return

    setIsSaving(true)
    try {
      const group = await apiClient.createJobQuestionGroup(currentOrganization.id, {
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

      notify.success(t("jobQuestions.notifications.created"))
      router.push(`/${locale}/dashboard/job-questions?highlight=${group.id}`)
    } catch (error) {
      console.error("Failed to create question group:", error)
      notify.error(t("jobQuestions.notifications.createFailed"))
    } finally {
      setIsSaving(false)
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
    <JobQuestionGroupFormTemplate
      mode="create"
      formState={formState}
      errors={errors}
      isLoading={false}
      isSaving={isSaving}
      onFieldChange={handleFieldChange}
      onQuestionsChange={handleQuestionsChange}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  )
}

export function NewJobQuestionGroupClient() {
  return (
    <Suspense fallback={null}>
      <NewJobQuestionGroupContent />
    </Suspense>
  )
}
