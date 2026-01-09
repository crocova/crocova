"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type {
  CreateJourneyDto,
  CreateJourneyNotificationDto,
  CreateJourneyStepDto,
  JobPostingSummaryDto,
  JourneyNotificationChannel,
  JourneyStepType,
  JourneyTriggerType,
  NotificationTriggerCondition,
} from "@crocova/types"

import { JourneyEditorTemplate } from "@/components/ui-v3/templates/journey-editor-template"
import { useOrganization } from "@/contexts/organization"
import { useJourneyBuilder } from "@/hooks/use-journey-builder"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import {
  getJobPostingIdsForApi,
  type JourneyFormErrors,
  type JourneyFormState,
  type JourneyNotificationFormState,
  type JourneyStepFormState,
} from "@/types/journey"

// Transform frontend notification to API format
function transformNotification(notif: JourneyNotificationFormState): CreateJourneyNotificationDto {
  // Map frontend triggerOn to backend NotificationTriggerCondition
  const triggerOnMap: Record<string, NotificationTriggerCondition> = {
    success: "ON_SUCCESS" as NotificationTriggerCondition,
    failure: "ON_FAILURE" as NotificationTriggerCondition,
    both: "ALWAYS" as NotificationTriggerCondition,
  }

  // Build config based on channel
  let config: Record<string, unknown> = {}
  if (notif.channel === "EMAIL" && notif.emailConfig) {
    config = { ...notif.emailConfig }
  } else if (notif.channel === "SLACK" && notif.slackConfig) {
    config = { ...notif.slackConfig }
  } else if (notif.channel === "LINEAR" && notif.linearConfig) {
    config = { ...notif.linearConfig }
  }

  // Get mapped triggerOn - should always exist since UI only allows success/failure/both
  const mappedTriggerOn = triggerOnMap[notif.triggerOn]
  if (!mappedTriggerOn) {
    // This should never happen, but log if it does for debugging
    console.error("Invalid triggerOn value in notification:", notif.triggerOn, "- using ON_SUCCESS")
  }

  return {
    channel: notif.channel as JourneyNotificationChannel,
    // Default to ON_SUCCESS (safer than ALWAYS which fires on both success and failure)
    triggerOn: mappedTriggerOn || ("ON_SUCCESS" as NotificationTriggerCondition),
    isEnabled: notif.isEnabled,
    config,
  }
}

// Transform frontend step to API format
function transformStep(step: JourneyStepFormState): CreateJourneyStepDto {
  return {
    name: step.name,
    type: step.type as JourneyStepType,
    isEnabled: step.isEnabled,
    config: step.config as Record<string, unknown>,
    notifications: step.notifications.map(transformNotification),
  }
}

// Transform frontend form state to API CreateJourneyDto
function transformToCreateDto(formState: JourneyFormState): CreateJourneyDto {
  const jobPostingIds = getJobPostingIdsForApi(formState)

  return {
    name: formState.name,
    description: formState.description || undefined,
    triggerType: formState.triggerType as JourneyTriggerType,
    triggerConfig: formState.triggerConfig as Record<string, unknown>,
    jobPostingIds,
    steps: formState.steps
      .filter((s) => s.type !== "END") // Don't send END steps to backend
      .map(transformStep),
    triggerNotifications: formState.triggerNotifications.map(transformNotification),
  }
}

export function NewJourneyClient() {
  const t = useTranslations()
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const { currentOrganization } = useOrganization()
  const notify = useNotification()

  // Journey builder hook
  const builder = useJourneyBuilder()

  // Refs for stable access in callbacks (avoids dependency issues)
  const builderRef = useRef(builder)
  builderRef.current = builder
  const jobPostingsRef = useRef<JobPostingSummaryDto[]>([])

  // State
  const [errors, setErrors] = useState<JourneyFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Job postings state
  const [jobPostings, setJobPostings] = useState<JobPostingSummaryDto[]>([])
  const [isLoadingJobPostings, setIsLoadingJobPostings] = useState(false)

  // Fetch job postings for the organization
  useEffect(() => {
    if (!currentOrganization) return

    setIsLoadingJobPostings(true)
    apiClient
      .getJobPostings(currentOrganization.id)
      .then((response) => {
        setJobPostings(response.data)
        jobPostingsRef.current = response.data
      })
      .catch((error) => console.error("Failed to fetch job postings:", error))
      .finally(() => setIsLoadingJobPostings(false))
  }, [currentOrganization])

  // Validate form using effective name - uses refs for stable callback
  const validateForm = useCallback((): boolean => {
    const newErrors: JourneyFormErrors = {}

    // Use effective name (either explicit or computed default)
    const effectiveName = builderRef.current.getEffectiveName(jobPostingsRef.current)
    if (!effectiveName.trim()) {
      newErrors.name = t("journeys.validation.nameRequired")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [t])

  // Handle save (as draft) - uses refs for stable callback
  const handleSubmit = useCallback(async () => {
    if (!currentOrganization) return

    // Persist effective name before validation
    const effectiveName = builderRef.current.getEffectiveName(jobPostingsRef.current)
    builderRef.current.setNameIfEmpty(effectiveName)

    if (!validateForm()) {
      notify.error(t("journeys.validation.fixErrors"))
      return
    }

    setIsSubmitting(true)
    try {
      const createDto = transformToCreateDto(builderRef.current.formState)
      await apiClient.createJourney(currentOrganization.id, createDto)

      notify.success(t("journeys.toasts.savedAsDraft"))
      router.push(`/${locale}/dashboard/journeys`)
    } catch (error) {
      console.error("Failed to save journey:", error)
      notify.error(t("journeys.toasts.saveFailed"))
    } finally {
      setIsSubmitting(false)
    }
  }, [currentOrganization, validateForm, notify, router, locale, t])

  // Handle activate (save and activate) - uses refs for stable callback
  const handleActivate = useCallback(async () => {
    if (!currentOrganization) return

    // Persist effective name before validation
    const effectiveName = builderRef.current.getEffectiveName(jobPostingsRef.current)
    builderRef.current.setNameIfEmpty(effectiveName)

    if (!validateForm()) {
      notify.error(t("journeys.validation.fixErrors"))
      return
    }

    // Check for at least one non-END step
    const hasSteps = builderRef.current.formState.steps.some((s) => s.type !== "END")
    if (!hasSteps) {
      notify.error(t("journeys.validation.addAtLeastOneStep"))
      return
    }

    setIsSubmitting(true)
    try {
      // First create the journey
      const createDto = transformToCreateDto(builderRef.current.formState)
      const journey = await apiClient.createJourney(currentOrganization.id, createDto)

      // Then activate it
      await apiClient.activateJourney(currentOrganization.id, journey.id)

      notify.success(t("journeys.toasts.activated"))
      router.push(`/${locale}/dashboard/journeys`)
    } catch (error) {
      console.error("Failed to activate journey:", error)
      notify.error(t("journeys.toasts.activateFailed"))
    } finally {
      setIsSubmitting(false)
    }
  }, [currentOrganization, validateForm, notify, router, locale, t])

  // Handle cancel
  const handleCancel = useCallback(() => {
    router.push(`/${locale}/dashboard/journeys`)
  }, [router, locale])

  // No organization state
  if (!currentOrganization) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-gray-900">
            {t("journeys.noOrgSelected")}
          </h2>
          <p className="text-gray-600">{t("journeys.selectOrCreateOrg")}</p>
        </div>
      </div>
    )
  }

  return (
    <JourneyEditorTemplate
      mode="create"
      builder={builder}
      errors={errors}
      jobPostings={jobPostings}
      isLoadingJobPostings={isLoadingJobPostings}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      onActivate={handleActivate}
    />
  )
}
