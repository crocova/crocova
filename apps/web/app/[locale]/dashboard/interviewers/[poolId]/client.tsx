"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { RescheduleInterviewModal } from "@/components/ui-v3/organisms/reschedule-interview-modal"
import { InterviewerPoolDetailTemplate } from "@/components/ui-v3/templates/interviewer-pool-detail-template"
import { useAuth } from "@/contexts/auth"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type {
  CalendarInterview,
  CreateAvailabilityDto,
  InterviewerPoolFormState,
  InterviewerPoolMemberWithUserDto,
  InterviewerPoolWithMembersDto,
  MemberAvailabilityDto,
  ScheduledInterviewWithParticipantsDto,
  UpdatePoolMemberDto,
  UserSummaryDto,
} from "@/types/interview-template"

function InterviewerPoolDetailContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const poolId = routeParams.poolId as string
  const { currentOrganization } = useOrganization()
  const { user } = useAuth()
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
    defaultMaxPerDay: 4,
    defaultMaxPerWeek: 15,
  })
  const [originalFormState, setOriginalFormState] = useState<InterviewerPoolFormState | null>(null)

  // Modal states
  const [showAddMembersModal, setShowAddMembersModal] = useState(false)
  const [memberToEdit, setMemberToEdit] = useState<InterviewerPoolMemberWithUserDto | null>(null)
  const [memberToRemove, setMemberToRemove] = useState<InterviewerPoolMemberWithUserDto | null>(
    null
  )
  const [memberSettings, setMemberSettings] = useState<UpdatePoolMemberDto>({})

  // Availability modal states
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false)
  const [memberForAvailability, setMemberForAvailability] =
    useState<InterviewerPoolMemberWithUserDto | null>(null)
  const [memberAvailability, setMemberAvailability] = useState<MemberAvailabilityDto | null>(null)
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false)
  const [isSavingAvailability, setIsSavingAvailability] = useState(false)

  // Pool interviews state
  const [poolInterviews, setPoolInterviews] = useState<CalendarInterview[]>([])
  const [rawInterviews, setRawInterviews] = useState<ScheduledInterviewWithParticipantsDto[]>([])
  const [interviewToReschedule, setInterviewToReschedule] =
    useState<ScheduledInterviewWithParticipantsDto | null>(null)

  // Available members for add modal
  const [availableMembers, setAvailableMembers] = useState<UserSummaryDto[]>([])
  const [isAddingMembers, setIsAddingMembers] = useState(false)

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
        defaultMaxPerDay: 4,
        defaultMaxPerWeek: 15,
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

  // Transform API interview data to CalendarInterview format
  const transformToCalendarInterviews = useCallback(
    (
      interviews: ScheduledInterviewWithParticipantsDto[],
      members: InterviewerPoolMemberWithUserDto[]
    ): CalendarInterview[] => {
      return interviews.map((interview) => {
        // Find the interviewer from participants
        const memberUserIds = members.map((m) => m.userId)
        const interviewerParticipant = interview.participants.find((p) =>
          memberUserIds.includes(p.userId)
        )
        const member = members.find((m) => m.userId === interviewerParticipant?.userId)
        const memberIndex = member ? members.indexOf(member) : 0

        // Calculate end time based on duration
        const startTime = interview.scheduledAt ? new Date(interview.scheduledAt) : new Date()
        const endTime = new Date(startTime.getTime() + interview.duration * 60 * 1000)

        return {
          id: interview.id,
          title: interview.title,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          status: interview.status,
          format: interview.format,
          description: interview.description ?? undefined,
          meetingLink: interview.meetingLink ?? undefined,
          interviewer: member
            ? {
                id: member.userId,
                name: member.user.name || member.user.email,
                avatarUrl: member.user.image ?? undefined,
                colorIndex: memberIndex,
                title: member.user.title ?? undefined,
              }
            : undefined,
          applicant: {
            name: interview.candidateName,
            email: interview.candidateEmail,
          },
        }
      })
    },
    []
  )

  // Fetch pool interviews
  const fetchPoolInterviews = useCallback(async () => {
    if (!currentOrganization || !pool) return

    try {
      // Get interviews for current week
      const now = new Date()
      const startOfWeek = new Date(now)
      startOfWeek.setDate(now.getDate() - now.getDay())
      startOfWeek.setHours(0, 0, 0, 0)
      const endOfWeek = new Date(startOfWeek)
      endOfWeek.setDate(startOfWeek.getDate() + 7)

      const interviews = await apiClient.getPoolInterviews(
        currentOrganization.id,
        poolId,
        startOfWeek,
        endOfWeek
      )
      setRawInterviews(interviews)
      const calendarInterviews = transformToCalendarInterviews(interviews, pool.members)
      setPoolInterviews(calendarInterviews)
    } catch (error) {
      console.error("Failed to fetch pool interviews:", error)
      notify.error(t("notifications.fetchFailed"))
    }
  }, [currentOrganization, pool, poolId, transformToCalendarInterviews, notify, t])

  // Fetch available members for add modal
  const fetchAvailableMembers = useCallback(async () => {
    if (!currentOrganization) return

    try {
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
      console.error("Failed to fetch organization members:", error)
      notify.error(t("notifications.fetchFailed"))
    }
  }, [currentOrganization, notify, t])

  useEffect(() => {
    fetchPool()
  }, [fetchPool])

  // Fetch available members when modal opens
  useEffect(() => {
    if (showAddMembersModal) {
      fetchAvailableMembers()
    }
  }, [showAddMembersModal, fetchAvailableMembers])

  // Fetch interviews when pool is loaded
  useEffect(() => {
    if (pool) {
      fetchPoolInterviews()
    }
  }, [pool, fetchPoolInterviews])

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

  // Add members handler
  const handleAddMembers = async (memberIds: string[]) => {
    if (!pool || !currentOrganization || memberIds.length === 0) return

    setIsAddingMembers(true)
    try {
      await apiClient.addPoolMembers(
        currentOrganization.id,
        pool.id,
        memberIds.map((userId) => ({ userId }))
      )

      // Refresh pool to get updated members list
      await fetchPool()

      notify.success(t("interviewerPools.notifications.membersAdded"))
      setShowAddMembersModal(false)
    } catch (error) {
      console.error("Failed to add members:", error)
      notify.error(t("interviewerPools.notifications.memberAddFailed"))
    } finally {
      setIsAddingMembers(false)
    }
  }

  // Availability handlers
  const handleOpenAvailability = async (member: InterviewerPoolMemberWithUserDto) => {
    if (!currentOrganization || !pool) return

    setMemberForAvailability(member)
    setShowAvailabilityModal(true)
    setIsLoadingAvailability(true)

    try {
      const availability = await apiClient.getMemberAvailability(
        currentOrganization.id,
        pool.id,
        member.id
      )
      setMemberAvailability(availability)
    } catch (error) {
      console.error("Failed to load availability:", error)
      notify.error(t("availability.notifications.saveFailed"))
    } finally {
      setIsLoadingAvailability(false)
    }
  }

  const handleCloseAvailability = () => {
    setShowAvailabilityModal(false)
    setMemberForAvailability(null)
    setMemberAvailability(null)
  }

  const handleSaveAvailability = async (data: CreateAvailabilityDto) => {
    if (!currentOrganization || !pool || !memberForAvailability) return

    setIsSavingAvailability(true)
    try {
      await apiClient.setMemberAvailability(
        currentOrganization.id,
        pool.id,
        memberForAvailability.id,
        data
      )
      notify.success(t("availability.notifications.saved"))
      // Reload availability to get updated data
      const availability = await apiClient.getMemberAvailability(
        currentOrganization.id,
        pool.id,
        memberForAvailability.id
      )
      setMemberAvailability(availability)
    } catch (error) {
      console.error("Failed to save availability:", error)
      notify.error(t("availability.notifications.saveFailed"))
      throw error
    } finally {
      setIsSavingAvailability(false)
    }
  }

  const handleAddBlockedTime = async (startTime: string, endTime: string, reason?: string) => {
    if (!currentOrganization || !pool || !memberForAvailability) return

    try {
      await apiClient.addBlockedTime(currentOrganization.id, pool.id, memberForAvailability.id, {
        startTime,
        endTime,
        reason,
      })
      notify.success(t("availability.notifications.blockedTimeAdded"))
      // Reload availability to get updated blocked times
      const availability = await apiClient.getMemberAvailability(
        currentOrganization.id,
        pool.id,
        memberForAvailability.id
      )
      setMemberAvailability(availability)
    } catch (error) {
      console.error("Failed to add blocked time:", error)
      notify.error(t("availability.notifications.blockedTimeAddFailed"))
      throw error
    }
  }

  const handleRemoveBlockedTime = async (blockedTimeId: string) => {
    if (!currentOrganization || !pool || !memberForAvailability) return

    try {
      await apiClient.removeBlockedTime(
        currentOrganization.id,
        pool.id,
        memberForAvailability.id,
        blockedTimeId
      )
      notify.success(t("availability.notifications.blockedTimeRemoved"))
      // Update local state to remove blocked time
      setMemberAvailability((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          blockedTimes: prev.blockedTimes.filter((bt) => bt.id !== blockedTimeId),
        }
      })
    } catch (error) {
      console.error("Failed to remove blocked time:", error)
      notify.error(t("availability.notifications.blockedTimeRemoveFailed"))
      throw error
    }
  }

  // Reschedule interview handlers
  const handleRescheduleInterview = (calendarInterview: CalendarInterview) => {
    // Find the raw interview by ID
    const rawInterview = rawInterviews.find((i) => i.id === calendarInterview.id)
    if (rawInterview) {
      setInterviewToReschedule(rawInterview)
    }
  }

  const handleCloseReschedule = () => {
    setInterviewToReschedule(null)
  }

  const handleRescheduleSuccess = () => {
    // Refresh the interviews list
    fetchPoolInterviews()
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
      <InterviewerPoolDetailTemplate
        pool={pool}
        formState={formState}
        interviews={poolInterviews}
        isLoading={isLoading}
        isSaving={isSaving}
        isDirty={isDirty}
        isEditMode={isEditMode}
        showAddMembersModal={showAddMembersModal}
        memberToEdit={memberToEdit}
        memberToRemove={memberToRemove}
        memberSettings={memberSettings}
        // Availability props
        showAvailabilityModal={showAvailabilityModal}
        memberAvailability={memberAvailability}
        isLoadingAvailability={isLoadingAvailability}
        isSavingAvailability={isSavingAvailability}
        onFieldChange={handleFieldChange}
        onSave={handleSave}
        onCancel={handleCancel}
        onEnterEditMode={handleEnterEditMode}
        onExitEditMode={handleExitEditMode}
        availableMembers={availableMembers}
        isAddingMembers={isAddingMembers}
        onOpenAddMembers={() => setShowAddMembersModal(true)}
        onCloseAddMembers={() => setShowAddMembersModal(false)}
        onAddMembers={handleAddMembers}
        onToggleMemberAvailability={handleToggleMemberAvailability}
        onOpenMemberSettings={handleOpenMemberSettings}
        onCloseMemberSettings={handleCloseMemberSettings}
        onMemberSettingChange={handleMemberSettingChange}
        onSaveMemberSettings={handleSaveMemberSettings}
        onRemoveMember={handleRemoveMember}
        onConfirmRemoveMember={handleConfirmRemoveMember}
        onCancelRemoveMember={handleCancelRemoveMember}
        // Availability handlers
        onOpenAvailability={handleOpenAvailability}
        onCloseAvailability={handleCloseAvailability}
        onSaveAvailability={handleSaveAvailability}
        onAddBlockedTime={handleAddBlockedTime}
        onRemoveBlockedTime={handleRemoveBlockedTime}
        // Interview actions
        onRescheduleInterview={handleRescheduleInterview}
        userTimezone={user?.timezone}
      />

      {/* Reschedule Interview Modal */}
      <RescheduleInterviewModal
        interview={interviewToReschedule}
        isOpen={!!interviewToReschedule}
        onClose={handleCloseReschedule}
        onSuccess={handleRescheduleSuccess}
      />
    </>
  )
}

export function InterviewerPoolDetailClient() {
  return (
    <Suspense fallback={null}>
      <InterviewerPoolDetailContent />
    </Suspense>
  )
}
