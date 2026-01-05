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
  InterviewerPoolWithMembersDto,
  UserSummaryDto,
} from "@/types/interview-template"

function EditInterviewerPoolContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const poolId = routeParams.poolId as string
  const { currentOrganization } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Pool state
  const [pool, setPool] = useState<InterviewerPoolWithMembersDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [availableMembers, setAvailableMembers] = useState<UserSummaryDto[]>([])

  // Form state
  const [formState, setFormState] = useState<InterviewerPoolFormState>({
    name: "",
    description: "",
    selectionMode: "ROUND_ROBIN",
    memberIds: [],
  })
  const [errors, setErrors] = useState<InterviewerPoolFormErrors>({})

  // Fetch pool and organization members
  const fetchData = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)

      // Fetch pool and members in parallel
      const [poolResponse, membersResponse] = await Promise.all([
        apiClient.getInterviewerPool(currentOrganization.id, poolId),
        apiClient.getOrganizationMembers(currentOrganization.id),
      ])

      setPool(poolResponse)
      setAvailableMembers(
        membersResponse.map((m) => ({
          id: m.user.id,
          name: m.user.name,
          email: m.user.email,
          image: m.user.image,
        }))
      )

      // Initialize form state with pool data
      setFormState({
        name: poolResponse.name,
        description: poolResponse.description || "",
        selectionMode: poolResponse.selectionMode,
        memberIds: poolResponse.members.map((m) => m.userId),
      })
    } catch (error) {
      console.error("Failed to fetch pool:", error)
      notify.error(t("interviewerPools.notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
  }, [currentOrganization, poolId, notify, t])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Handler functions
  const handleFieldChange = (field: keyof InterviewerPoolFormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }))
    // Clear error when field is changed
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

    if (!validateForm() || !currentOrganization || !pool) return

    setIsSaving(true)
    try {
      await apiClient.updateInterviewerPool(currentOrganization.id, pool.id, {
        name: formState.name.trim(),
        description: formState.description.trim() || undefined,
        selectionMode: formState.selectionMode,
      })

      notify.success(t("interviewerPools.notifications.updated"))
      router.push(`/${locale}/dashboard/interviewers/${poolId}`)
    } catch (error) {
      console.error("Failed to update pool:", error)
      notify.error(t("interviewerPools.notifications.updateFailed"))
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
      mode="edit"
      poolId={poolId}
      formState={formState}
      errors={errors}
      availableMembers={availableMembers}
      isLoading={isLoading}
      isSaving={isSaving}
      onFieldChange={handleFieldChange}
      onMemberIdsChange={handleMemberIdsChange}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  )
}

export function EditInterviewerPoolClient() {
  return (
    <Suspense fallback={null}>
      <EditInterviewerPoolContent />
    </Suspense>
  )
}
