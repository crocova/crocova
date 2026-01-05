"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { InterviewerPoolDetailTemplate } from "@/components/ui-v3/templates/interviewer-pool-detail-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type {
  InterviewerPoolFormState,
  InterviewerPoolMemberWithUserDto,
  InterviewerPoolWithMembersDto,
  UpdatePoolMemberDto,
} from "@/types/interview-template"

function InterviewerPoolDetailContent() {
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

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false)

  // Form state
  const [formState, setFormState] = useState<InterviewerPoolFormState>({
    name: "",
    description: "",
    selectionMode: "ROUND_ROBIN",
    memberIds: [],
  })
  const [originalFormState, setOriginalFormState] = useState<InterviewerPoolFormState | null>(null)

  // Modal states
  const [showAddMembersModal, setShowAddMembersModal] = useState(false)
  const [memberToEdit, setMemberToEdit] = useState<InterviewerPoolMemberWithUserDto | null>(null)
  const [memberToRemove, setMemberToRemove] = useState<InterviewerPoolMemberWithUserDto | null>(
    null
  )
  const [memberSettings, setMemberSettings] = useState<UpdatePoolMemberDto>({})

  // Check if form is dirty
  const isDirty =
    originalFormState !== null &&
    (formState.name !== originalFormState.name ||
      formState.description !== originalFormState.description ||
      formState.selectionMode !== originalFormState.selectionMode)

  // Fetch pool
  const fetchPool = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoading(true)
      const response = await apiClient.getInterviewerPool(currentOrganization.id, poolId)
      setPool(response)

      // Initialize form state
      const initialState: InterviewerPoolFormState = {
        name: response.name,
        description: response.description || "",
        selectionMode: response.selectionMode,
        memberIds: [], // Members are managed separately in edit mode
      }
      setFormState(initialState)
      setOriginalFormState(initialState)
    } catch (error) {
      console.error("Failed to fetch pool:", error)
      notify.error(t("interviewerPools.notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
    }
  }, [currentOrganization, poolId, notify, t])

  useEffect(() => {
    fetchPool()
  }, [fetchPool])

  // Form handlers
  const handleFieldChange = (field: keyof InterviewerPoolFormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    if (!pool || !currentOrganization) return

    setIsSaving(true)
    try {
      await apiClient.updateInterviewerPool(currentOrganization.id, pool.id, {
        name: formState.name,
        description: formState.description || undefined,
        selectionMode: formState.selectionMode,
      })

      // Update pool with new values from form
      setPool((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          name: formState.name,
          description: formState.description,
          selectionMode: formState.selectionMode,
        }
      })

      setOriginalFormState(formState)
      notify.success(t("interviewerPools.notifications.updated"))

      // Exit edit mode on success
      setIsEditMode(false)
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

  // Edit mode handlers
  const handleEnterEditMode = () => {
    const editUrl = `/${locale}/dashboard/interviewers/${poolId}/edit`
    console.log("[PoolDetail] Navigating to edit page:", editUrl)
    router.push(editUrl)
  }

  const handleExitEditMode = () => {
    // Reset form to original state if dirty
    if (isDirty && originalFormState) {
      setFormState(originalFormState)
    }
    setIsEditMode(false)
  }

  // Member handlers
  const handleToggleMemberAvailability = async (member: InterviewerPoolMemberWithUserDto) => {
    if (!pool || !currentOrganization) return

    try {
      await apiClient.updatePoolMember(currentOrganization.id, pool.id, member.id, {
        isAvailable: !member.isAvailable,
      })

      // Update local state
      setPool((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          members: prev.members.map((m) =>
            m.id === member.id ? { ...m, isAvailable: !m.isAvailable } : m
          ),
          availableMemberCount: prev.availableMemberCount + (member.isAvailable ? -1 : 1),
        }
      })

      notify.success(t("interviewerPools.notifications.memberUpdated"))
    } catch (error) {
      console.error("Failed to toggle availability:", error)
      notify.error(t("interviewerPools.notifications.memberUpdateFailed"))
    }
  }

  const handleOpenMemberSettings = (member: InterviewerPoolMemberWithUserDto) => {
    setMemberToEdit(member)
    setMemberSettings({
      maxInterviewsPerDay: member.maxInterviewsPerDay,
      maxInterviewsPerWeek: member.maxInterviewsPerWeek,
      isAvailable: member.isAvailable,
    })
  }

  const handleCloseMemberSettings = () => {
    setMemberToEdit(null)
    setMemberSettings({})
  }

  const handleMemberSettingChange = (field: keyof UpdatePoolMemberDto, value: number | boolean) => {
    setMemberSettings((prev) => ({ ...prev, [field]: value }))
  }

  const handleSaveMemberSettings = async () => {
    if (!memberToEdit || !pool || !currentOrganization) return

    try {
      await apiClient.updatePoolMember(
        currentOrganization.id,
        pool.id,
        memberToEdit.id,
        memberSettings
      )

      // Update local state
      setPool((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          members: prev.members.map((m) =>
            m.id === memberToEdit.id
              ? {
                  ...m,
                  ...memberSettings,
                }
              : m
          ),
        }
      })

      notify.success(t("interviewerPools.notifications.memberUpdated"))
      handleCloseMemberSettings()
    } catch (error) {
      console.error("Failed to update member:", error)
      notify.error(t("interviewerPools.notifications.memberUpdateFailed"))
    }
  }

  const handleRemoveMember = (member: InterviewerPoolMemberWithUserDto) => {
    setMemberToRemove(member)
  }

  const handleConfirmRemoveMember = async () => {
    if (!memberToRemove || !pool || !currentOrganization) return

    try {
      await apiClient.removePoolMember(currentOrganization.id, pool.id, memberToRemove.userId)

      // Update local state
      setPool((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          members: prev.members.filter((m) => m.id !== memberToRemove.id),
          memberCount: prev.memberCount - 1,
          availableMemberCount: memberToRemove.isAvailable
            ? prev.availableMemberCount - 1
            : prev.availableMemberCount,
        }
      })

      notify.success(t("interviewerPools.notifications.memberRemoved"))
      setMemberToRemove(null)
    } catch (error) {
      console.error("Failed to remove member:", error)
      notify.error(t("interviewerPools.notifications.memberRemoveFailed"))
    }
  }

  const handleCancelRemoveMember = () => {
    setMemberToRemove(null)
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
    <InterviewerPoolDetailTemplate
      pool={pool}
      formState={formState}
      isLoading={isLoading}
      isSaving={isSaving}
      isDirty={isDirty}
      isEditMode={isEditMode}
      showAddMembersModal={showAddMembersModal}
      memberToEdit={memberToEdit}
      memberToRemove={memberToRemove}
      memberSettings={memberSettings}
      onFieldChange={handleFieldChange}
      onSave={handleSave}
      onCancel={handleCancel}
      onEnterEditMode={handleEnterEditMode}
      onExitEditMode={handleExitEditMode}
      onOpenAddMembers={() => setShowAddMembersModal(true)}
      onCloseAddMembers={() => setShowAddMembersModal(false)}
      onToggleMemberAvailability={handleToggleMemberAvailability}
      onOpenMemberSettings={handleOpenMemberSettings}
      onCloseMemberSettings={handleCloseMemberSettings}
      onMemberSettingChange={handleMemberSettingChange}
      onSaveMemberSettings={handleSaveMemberSettings}
      onRemoveMember={handleRemoveMember}
      onConfirmRemoveMember={handleConfirmRemoveMember}
      onCancelRemoveMember={handleCancelRemoveMember}
    />
  )
}

export function InterviewerPoolDetailClient() {
  return (
    <Suspense fallback={null}>
      <InterviewerPoolDetailContent />
    </Suspense>
  )
}
