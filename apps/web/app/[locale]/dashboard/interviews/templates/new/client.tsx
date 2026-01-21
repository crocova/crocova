"use client"

import { Suspense, useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import { Heading } from "@/components/ui-v3/atoms/heading"
import { InterviewTemplatePicker } from "@/components/ui-v3/organisms/interview-template-picker"
import { InterviewTemplateFormTemplate } from "@/components/ui-v3/templates/interview-template-form-template"
import { useOrganization } from "@/contexts/organization"
import { useInterviewTemplatePickerPreference } from "@/hooks/use-interview-template-picker-preference"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import type {
  InterviewerPoolWithDetailsDto,
  InterviewerSlotAssignment,
  InterviewTemplateFormErrors,
  InterviewTemplateFormState,
  UserSummaryDto,
} from "@/types/interview-template"
import { initialInterviewTemplateFormState } from "@/types/interview-template"
import type { InterviewTemplatePickerTemplate } from "@/types/interview-template-picker"

type PageStep = "picker" | "form"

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

function NewInterviewTemplateContent() {
  const router = useRouter()
  const routeParams = useParams()
  const locale = routeParams.locale as string
  const { currentOrganization } = useOrganization()
  const t = useTranslations()
  const notify = useNotification()

  // Template picker preference hook
  const {
    shouldSkipPicker,
    setSkipPreference,
    setLastUsedTemplate,
    isLoaded: isPreferenceLoaded,
  } = useInterviewTemplatePickerPreference()

  // Page step state
  const [step, setStep] = useState<PageStep>("picker")

  // Determine initial step based on preference
  useEffect(() => {
    if (!isPreferenceLoaded) return
    if (shouldSkipPicker) {
      setStep("form")
    } else {
      setStep("picker")
    }
  }, [isPreferenceLoaded, shouldSkipPicker])

  // Form state
  const [formState, setFormState] = useState<InterviewTemplateFormState>(
    initialInterviewTemplateFormState
  )
  const [errors, setErrors] = useState<InterviewTemplateFormErrors>({})
  const [isSaving, setIsSaving] = useState(false)

  // Data for dropdowns
  const [pools, setPools] = useState<InterviewerPoolWithDetailsDto[]>([])
  const [members, setMembers] = useState<UserSummaryDto[]>([])
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplateDto[]>([])
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccountDto[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)

  // Fetch data for dropdowns
  const fetchData = useCallback(async () => {
    if (!currentOrganization) return

    try {
      setIsLoadingData(true)
      const [poolsRes, membersRes, templatesRes, accountsRes] = await Promise.all([
        apiClient.getInterviewerPools(currentOrganization.id),
        apiClient.getOrganizationMembers(currentOrganization.id),
        apiClient.getEmailTemplates(currentOrganization.id),
        apiClient.getConnectedEmailAccounts(currentOrganization.id),
      ])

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
      setIsLoadingData(false)
    }
  }, [currentOrganization, notify, t])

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

    if (!validateForm() || !currentOrganization) return

    setIsSaving(true)
    try {
      const template = await apiClient.createInterviewTemplate(currentOrganization.id, {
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

      notify.success(t("interviewTemplates.notifications.created"))
      router.push(`/${locale}/dashboard/interviews/templates?highlight=${template.id}`)
    } catch (error) {
      console.error("Failed to create template:", error)
      notify.error(t("interviewTemplates.notifications.createFailed"))
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    router.back()
  }

  // Handler for template picker selection
  const handlePickerSelect = useCallback(
    (template: InterviewTemplatePickerTemplate | null) => {
      if (template) {
        // Pre-fill form with template content
        setFormState({
          ...initialInterviewTemplateFormState,
          ...template.content,
        })
        setLastUsedTemplate(template.id)
      } else {
        // Start from scratch
        setFormState(initialInterviewTemplateFormState)
        setLastUsedTemplate(null)
      }
      setStep("form")
    },
    [setLastUsedTemplate]
  )

  // Handler for skip preference change
  const handleSkipPreferenceChange = useCallback(
    (skip: boolean) => {
      setSkipPreference(skip)
    },
    [setSkipPreference]
  )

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

  // Render picker step
  if (step === "picker") {
    return (
      <div className="min-h-[60vh]">
        <InterviewTemplatePicker
          onSelect={handlePickerSelect}
          onSkipPreferenceChange={handleSkipPreferenceChange}
          skipPreference={shouldSkipPicker}
        />
      </div>
    )
  }

  // Render form step
  return (
    <InterviewTemplateFormTemplate
      mode="create"
      formState={formState}
      errors={errors}
      pools={pools}
      members={members}
      emailTemplates={emailTemplates}
      connectedAccounts={connectedAccounts}
      isLoadingData={isLoadingData}
      isSaving={isSaving}
      onFieldChange={handleFieldChange}
      onSlotUpdate={handleSlotUpdate}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
  )
}

export function NewInterviewTemplateClient() {
  return (
    <Suspense fallback={null}>
      <NewInterviewTemplateContent />
    </Suspense>
  )
}
