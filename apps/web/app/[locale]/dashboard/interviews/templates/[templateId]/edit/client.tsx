"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { InterviewTemplateFormTemplate } from "@/components/ui-v3/templates/interview-template-form-template"
import { useOrganization } from "@/contexts/organization"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type {
  InterviewerPoolWithDetailsDto,
  InterviewerSlotAssignment,
  InterviewTemplateFormErrors,
  InterviewTemplateFormState,
  InterviewTemplateWithDetailsDto,
  UserSummaryDto,
} from "@/types/interview-template"
import { initialInterviewTemplateFormState } from "@/types/interview-template"

interface EmailTemplateDto {
  id: string
  name: string
  subject: string
  body: string
}

interface ConnectedAccountDto {
  id: string
  email: string
  provider: string
}

function EditInterviewTemplateContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const templateId = routeParams.templateId as string
  const { currentOrganization } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Form state
  const [formState, setFormState] = useState<InterviewTemplateFormState>(
    initialInterviewTemplateFormState
  )
  const [errors, setErrors] = useState<InterviewTemplateFormErrors>({})
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Data for dropdowns
  const [pools, setPools] = useState<InterviewerPoolWithDetailsDto[]>([])
  const [members, setMembers] = useState<UserSummaryDto[]>([])
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplateDto[]>([])
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccountDto[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)

  // Convert template to form state
  const templateToFormState = (
    template: InterviewTemplateWithDetailsDto
  ): InterviewTemplateFormState => {
    // DEBUG: Log raw template data from API
    console.log("[DEBUG] templateToFormState - Input:", {
      interviewerCount: template.interviewerCount,
      interviewerSlots: template.interviewerSlots,
      slotsType: typeof template.interviewerSlots,
      isArray: Array.isArray(template.interviewerSlots),
      slotsLength: template.interviewerSlots?.length,
    })

    // Robustly extract interviewerSlots as a proper array
    // Handles Prisma JSON field edge cases where data might not be a true JS Array
    let slots: InterviewerSlotAssignment[] = []

    if (template.interviewerSlots) {
      if (Array.isArray(template.interviewerSlots)) {
        // Deep copy each slot to ensure proper object references
        slots = template.interviewerSlots.map((slot) => ({ ...slot }))
        console.log("[DEBUG] Parsed as array, slots:", slots.length)
      } else if (typeof template.interviewerSlots === "object") {
        // Fallback: If it's an object but not array, convert values to array
        slots = Object.values(template.interviewerSlots).map((slot) => {
          if (typeof slot === "object" && slot !== null && "type" in slot) {
            const s = slot as InterviewerSlotAssignment
            return { type: s.type, poolId: s.poolId, interviewerId: s.interviewerId }
          }
          return { type: "POOL" as const }
        })
        console.log("[DEBUG] Parsed as object, slots:", slots.length)
      }
    } else {
      console.log("[DEBUG] interviewerSlots is falsy")
    }

    const count = template.interviewerCount || 1

    // Ensure slots array length matches count
    if (slots.length < count) {
      console.log("[DEBUG] Padding slots from", slots.length, "to", count)
      // Pad with empty slots
      for (let i = slots.length; i < count; i++) {
        slots.push({ type: "POOL" })
      }
    } else if (slots.length > count) {
      // Trim excess slots
      slots = slots.slice(0, count)
    }

    console.log("[DEBUG] templateToFormState - Output:", {
      interviewerCount: count,
      slotsLength: slots.length,
      slots: slots,
    })

    return {
      name: template.name,
      description: template.description || "",
      departmentId: template.departmentId || undefined,
      duration: template.duration,
      format: template.format,
      interviewerCount: count,
      interviewerSlots: slots,
      enableSelfScheduling: template.enableSelfScheduling,
      schedulingWindowDays: template.schedulingWindowDays,
      bufferMinutes: template.bufferMinutes,
      allowReschedule: template.allowReschedule,
      maxReschedules: template.maxReschedules,
      rescheduleDeadlineHours: template.rescheduleDeadlineHours,
      reminders: template.reminders,
      meetingDescription: template.meetingDescription || "",
      emailTemplateId: template.emailTemplateId || undefined,
      emailSenderAccountId: template.emailSenderAccountId || undefined,
    }
  }

  // Fetch template and data for dropdowns
  const fetchData = useCallback(async () => {
    if (!currentOrganization || !templateId) return

    try {
      setIsLoading(true)
      setIsLoadingData(true)

      const [templateRes, poolsRes, membersRes, templatesRes, accountsRes] = await Promise.all([
        apiClient.getInterviewTemplate(currentOrganization.id, templateId),
        apiClient.getInterviewerPools(currentOrganization.id),
        apiClient.getOrganizationMembers(currentOrganization.id),
        apiClient.getEmailTemplates(currentOrganization.id),
        apiClient.getConnectedEmailAccounts(currentOrganization.id),
      ])

      // DEBUG: Log API response
      console.log("[DEBUG] API Response - templateRes:", {
        interviewerCount: templateRes.interviewerCount,
        interviewerSlots: templateRes.interviewerSlots,
      })

      const convertedState = templateToFormState(templateRes)
      console.log("[DEBUG] Converted state:", {
        interviewerCount: convertedState.interviewerCount,
        slotsLength: convertedState.interviewerSlots.length,
      })

      setFormState(convertedState)
      setPools(poolsRes)
      setMembers(
        membersRes.map((m) => ({
          id: m.user.id,
          name: m.user.name,
          email: m.user.email,
          image: m.user.image,
        }))
      )
      setEmailTemplates(templatesRes.data || [])
      setConnectedAccounts(accountsRes)
    } catch (error) {
      console.error("Failed to fetch data:", error)
      notify.error(t("interviewTemplates.notifications.fetchFailed"))
    } finally {
      setIsLoading(false)
      setIsLoadingData(false)
    }
  }, [currentOrganization, templateId, notify, t])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Handler functions
  const handleFieldChange = <K extends keyof InterviewTemplateFormState>(
    field: K,
    value: InterviewTemplateFormState[K]
  ) => {
    setFormState((prev) => {
      const newState = { ...prev, [field]: value }

      // Auto-adjust interviewer slots when count changes
      if (field === "interviewerCount") {
        const count = value as number
        const currentSlots = prev.interviewerSlots
        if (count > currentSlots.length) {
          // Add new slots
          const newSlots = [...currentSlots]
          for (let i = currentSlots.length; i < count; i++) {
            newSlots.push({ type: "POOL" })
          }
          newState.interviewerSlots = newSlots
        } else if (count < currentSlots.length) {
          // Remove extra slots
          newState.interviewerSlots = currentSlots.slice(0, count)
        }
      }

      return newState
    })

    // Clear related error
    const errorField = field as keyof InterviewTemplateFormErrors
    if (errors[errorField]) {
      setErrors((prev) => ({ ...prev, [errorField]: undefined }))
    }
  }

  const handleSlotUpdate = (index: number, slot: InterviewerSlotAssignment) => {
    setFormState((prev) => {
      const newSlots = [...prev.interviewerSlots]
      newSlots[index] = slot
      return { ...prev, interviewerSlots: newSlots }
    })

    if (errors.interviewerSlots) {
      setErrors((prev) => ({ ...prev, interviewerSlots: undefined }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: InterviewTemplateFormErrors = {}

    if (!formState.name.trim()) {
      newErrors.name = t("interviewTemplates.validation.nameRequired")
    }

    // Check all interviewer slots have a selection
    const slotsConfigured = formState.interviewerSlots.every((slot) =>
      slot.type === "POOL" ? !!slot.poolId : !!slot.interviewerId
    )
    if (!slotsConfigured) {
      newErrors.interviewerSlots = t("interviewTemplates.validation.interviewerSlotsRequired")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm() || !currentOrganization || !templateId) return

    setIsSaving(true)
    try {
      await apiClient.updateInterviewTemplate(currentOrganization.id, templateId, {
        name: formState.name.trim(),
        description: formState.description.trim() || undefined,
        departmentId: formState.departmentId || undefined,
        duration: formState.duration,
        format: formState.format,
        interviewerCount: formState.interviewerCount,
        interviewerSlots: formState.interviewerSlots,
        enableSelfScheduling: formState.enableSelfScheduling,
        schedulingWindowDays: formState.schedulingWindowDays,
        bufferMinutes: formState.bufferMinutes,
        allowReschedule: formState.allowReschedule,
        maxReschedules: formState.maxReschedules,
        rescheduleDeadlineHours: formState.rescheduleDeadlineHours,
        reminders: formState.reminders,
        meetingDescription: formState.meetingDescription.trim() || undefined,
        emailTemplateId: formState.emailTemplateId || undefined,
        emailSenderAccountId: formState.emailSenderAccountId || undefined,
      })

      notify.success(t("interviewTemplates.notifications.updated"))
      router.push(`/${locale}/dashboard/interviews/templates?highlight=${templateId}`)
    } catch (error) {
      console.error("Failed to update template:", error)
      notify.error(t("interviewTemplates.notifications.updateFailed"))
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
          <Heading level={2} className="mb-2 text-xl font-semibold text-gray-900">
            {t("dashboard.noOrganization")}
          </Heading>
          <p className="text-gray-600">{t("dashboard.createOrgToStart")}</p>
        </div>
      </div>
    )
  }

  return (
    <InterviewTemplateFormTemplate
      mode="edit"
      templateId={templateId}
      formState={formState}
      errors={errors}
      pools={pools}
      members={members}
      emailTemplates={emailTemplates}
      connectedAccounts={connectedAccounts}
      isLoading={isLoading}
      isLoadingData={isLoadingData}
      isSaving={isSaving}
      onFieldChange={handleFieldChange}
      onSlotUpdate={handleSlotUpdate}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  )
}

export function EditInterviewTemplateClient() {
  return (
    <Suspense fallback={null}>
      <EditInterviewTemplateContent />
    </Suspense>
  )
}
