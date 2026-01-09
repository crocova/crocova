"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { InterviewerPoolFormTemplate } from "@/components/ui-v3/templates/interviewer-pool-form-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type {
  InterviewerPoolFormErrors,
  InterviewerPoolFormState,
  UserSummaryDto,
} from "@/types/interview-template"
import { initialInterviewerPoolFormState } from "@/types/interview-template"

function NewInterviewerPoolContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const { currentOrganization } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Form state
  const [formState, setFormState] = useState<InterviewerPoolFormState>(
    initialInterviewerPoolFormState
  )
  const [errors, setErrors] = useState<InterviewerPoolFormErrors>({})
  const [isSaving, setIsSaving] = useState(false)
  const [availableMembers, setAvailableMembers] = useState<UserSummaryDto[]>([])
  const [isLoadingMembers, setIsLoadingMembers] = useState(true)

  // Fetch organization members
  const fetchMembers = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoadingMembers(true)
      const members = await apiClient.getOrganizationMembers(currentOrganization.id)
      setAvailableMembers(
        members.map((m) => ({
          id: m.user.id,
          name: m.user.name,
          email: m.user.email,
          image: m.user.image,
        }))
      )
    } catch (error) {
      console.error("Failed to fetch members:", error)
      notify.error(t("interviewerPools.notifications.fetchFailed"))
    } finally {
      setIsLoadingMembers(false)
    }
  }, [currentOrganization, notify, t])

  useEffect(() => {
    fetchMembers()
  }, [fetchMembers])

  // Handler functions
  const handleFieldChange = (field: keyof InterviewerPoolFormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }))
    // Clear error when field is changed (only for fields that can have errors)
    const errorField = field as keyof InterviewerPoolFormErrors
    if (errors[errorField]) {
      setErrors((prev) => ({ ...prev, [errorField]: undefined }))
    }
  }

  const handleMemberIdsChange = (memberIds: string[]) => {
    setFormState((prev) => ({ ...prev, memberIds }))
  }

  const validateForm = (): boolean => {
    const newErrors: InterviewerPoolFormErrors = {}

    if (!formState.name.trim()) {
      newErrors.name = t("interviewerPools.validation.nameRequired")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm() || !currentOrganization) return

    setIsSaving(true)
    try {
      const pool = await apiClient.createInterviewerPool(currentOrganization.id, {
        name: formState.name.trim(),
        description: formState.description.trim() || undefined,
        selectionMode: formState.selectionMode,
      })

      // If members were selected, add them to the pool with default limits
      if (formState.memberIds.length > 0) {
        await apiClient.addPoolMembers(
          currentOrganization.id,
          pool.id,
          formState.memberIds.map((userId) => ({
            userId,
            maxInterviewsPerDay: formState.defaultMaxPerDay,
            maxInterviewsPerWeek: formState.defaultMaxPerWeek,
          }))
        )
      }

      notify.success(t("interviewerPools.notifications.created"))
      router.push(`/${locale}/dashboard/interviewers?highlight=${pool.id}`)
    } catch (error) {
      console.error("Failed to create pool:", error)
      notify.error(t("interviewerPools.notifications.createFailed"))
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
    <InterviewerPoolFormTemplate
      mode="create"
      formState={formState}
      errors={errors}
      availableMembers={availableMembers}
      isLoading={isLoadingMembers}
      isSaving={isSaving}
      onFieldChange={handleFieldChange}
      onMemberIdsChange={handleMemberIdsChange}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  )
}

export function NewInterviewerPoolClient() {
  return (
    <Suspense fallback={null}>
      <NewInterviewerPoolContent />
    </Suspense>
  )
}
