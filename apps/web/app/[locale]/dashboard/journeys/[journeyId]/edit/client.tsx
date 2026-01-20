"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"

import type {
  JobPostingSummaryDto,
  JourneyNotificationChannel,
  JourneyStepType,
  JourneyTriggerType,
  JourneyWithDetailsDto,
  NotificationTriggerCondition,
  UpdateJourneyDto,
  UpdateJourneyNotificationDto,
  UpdateJourneyStepDto,
} from "@crocova/types"

import { JourneyEditorSkeletonTemplate } from "@/components/ui-v3/templates/journey-editor-skeleton-template"
import { JourneyEditorTemplate } from "@/components/ui-v3/templates/journey-editor-template"
import { useOrganization } from "@/contexts/organization"
import { useAutoCollapseSidebar } from "@/hooks/use-auto-collapse-sidebar"
import { useJourneyBuilder } from "@/hooks/use-journey-builder"
import { useNotification } from "@/hooks/use-notification"
import { apiClient } from "@/lib/api/client"
import { useTranslations } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import {
  getJobPostingIdsForApi,
  STEP_TYPE_META,
  validateJourneyForActivation,
  type NotificationTriggerCondition as FrontendTriggerCondition,
  type JourneyFormErrors,
  type JourneyFormState,
  type JourneyNotificationFormState,
  type JourneyStepFormState,
} from "@/types/journey"

// Map backend NotificationTriggerCondition to frontend format
function mapTriggerCondition(condition: NotificationTriggerCondition): FrontendTriggerCondition {
  const map: Record<NotificationTriggerCondition, FrontendTriggerCondition> = {
    ON_SUCCESS: "success",
    ON_FAILURE: "failure",
    ALWAYS: "both",
    ON_WAITING: "success", // ON_WAITING triggers on waiting (like ON_SUCCESS)
  }
  return map[condition] || "both"
}

// Map frontend triggerOn to backend NotificationTriggerCondition
function mapTriggerConditionToBackend(
  triggerOn: FrontendTriggerCondition
): NotificationTriggerCondition {
  const map: Record<FrontendTriggerCondition, NotificationTriggerCondition> = {
    success: "ON_SUCCESS" as NotificationTriggerCondition,
    failure: "ON_FAILURE" as NotificationTriggerCondition,
    both: "ALWAYS" as NotificationTriggerCondition,
  }
  const mapped = map[triggerOn]
  if (!mapped) {
    // This should never happen, but log if it does for debugging
    console.error("Invalid triggerOn value:", triggerOn, "- using ON_SUCCESS")
  }
  // Default to ON_SUCCESS (safer than ALWAYS which fires on both success and failure)
  return mapped || ("ON_SUCCESS" as NotificationTriggerCondition)
}

// Check if an ID is a real backend ID (not a client-generated temp ID)
function isRealId(id: string): boolean {
  // Client-generated IDs start with "step-", "notif-", etc.
  return !id.startsWith("step-") && !id.startsWith("notif-")
}

// Transform frontend notification to API update format
function transformNotificationForUpdate(
  notif: JourneyNotificationFormState
): UpdateJourneyNotificationDto {
  // Build config based on channel
  let config: Record<string, unknown> = {}
  if (notif.channel === "EMAIL" && notif.emailConfig) {
    config = { ...notif.emailConfig }
  } else if (notif.channel === "SLACK" && notif.slackConfig) {
    config = { ...notif.slackConfig }
  } else if (notif.channel === "LINEAR" && notif.linearConfig) {
    config = { ...notif.linearConfig }
  }

  return {
    // Only include id if it's a real backend ID
    ...(isRealId(notif.id) && { id: notif.id }),
    channel: notif.channel as JourneyNotificationChannel,
    triggerOn: mapTriggerConditionToBackend(notif.triggerOn),
    isEnabled: notif.isEnabled,
    config,
  }
}

// Transform frontend step to API update format
function transformStepForUpdate(step: JourneyStepFormState): UpdateJourneyStepDto {
  return {
    // Only include id if it's a real backend ID
    ...(isRealId(step.id) && { id: step.id }),
    name: step.name,
    type: step.type as JourneyStepType,
    isEnabled: step.isEnabled,
    config: step.config as Record<string, unknown>,
    notifications: step.notifications.map(transformNotificationForUpdate),
  }
}

// Generic notification type for transformation
interface NotificationLike {
  id: string
  channel: JourneyNotificationChannel
  triggerOn: NotificationTriggerCondition
  isEnabled: boolean
  config: Record<string, unknown>
}

// Transform API journey to frontend form state
function transformToFormState(journey: JourneyWithDetailsDto): JourneyFormState {
  // Transform notifications (works for both step and trigger notifications)
  const transformNotification = (notif: NotificationLike): JourneyNotificationFormState => {
    const config = notif.config as Record<string, unknown>
    const channel = notif.channel

    const base: JourneyNotificationFormState = {
      id: notif.id,
      channel: channel as JourneyNotificationFormState["channel"],
      triggerOn: mapTriggerCondition(notif.triggerOn),
      isEnabled: notif.isEnabled,
    }

    // Add channel-specific config
    if (channel === "EMAIL") {
      base.emailConfig = config as unknown as JourneyNotificationFormState["emailConfig"]
    } else if (channel === "SLACK") {
      base.slackConfig = config as unknown as JourneyNotificationFormState["slackConfig"]
    } else if (channel === "LINEAR") {
      base.linearConfig = config as unknown as JourneyNotificationFormState["linearConfig"]
    }

    return base
  }

  // Transform steps
  const transformStep = (
    step: JourneyWithDetailsDto["steps"][0],
    index: number
  ): JourneyStepFormState => ({
    id: step.id,
    name: step.name,
    type: step.type as JourneyStepFormState["type"],
    order: index,
    config: (step.config as Record<string, unknown>) || {},
    isEnabled: step.isEnabled,
    isExpanded: false,
    requiresApproval: (step as { requiresApproval?: boolean }).requiresApproval ?? false,
    notifications:
      step.notifications?.map((n) => transformNotification(n as NotificationLike)) || [],
  })

  // Build trigger config
  const triggerConfig: Record<string, unknown> = {
    ...(journey.triggerConfig as Record<string, unknown>),
  }

  // Add job posting ID to trigger config if applicable (single ID, not array)
  if (journey.triggerType === "APPLICATION_RECEIVED" && journey.jobPostings?.length) {
    // Take only the first job posting ID since we now limit to 1
    triggerConfig.jobPostingId = journey.jobPostings[0]?.id
    triggerConfig.allJobPostings = false
  }

  // Transform steps from API - END step should now be included from backend
  // Only add a default END step if not already present (for backwards compatibility)
  const transformedSteps: JourneyStepFormState[] = journey.steps?.map(transformStep) || []
  const hasEndStep = transformedSteps.some((s) => s.type === "END")
  if (!hasEndStep) {
    transformedSteps.push({
      id: "step-end-default",
      name: STEP_TYPE_META.END.label,
      type: "END",
      order: transformedSteps.length,
      config: {},
      isEnabled: true,
      isExpanded: false,
      requiresApproval: false,
      notifications: [],
    })
  }

  return {
    id: journey.id,
    name: journey.name,
    description: journey.description || "",
    status: journey.status as JourneyFormState["status"],
    triggerType: journey.triggerType as JourneyFormState["triggerType"],
    triggerConfig,
    triggerNotifications:
      journey.triggerNotifications?.map((n) => transformNotification(n as NotificationLike)) || [],
    steps: transformedSteps,
  }
}

export function EditJourneyClient() {
  const t = useTranslations()
  const router = useRouter()
  const params = useParams()
  const locale = params.locale as string
  const journeyId = params.journeyId as string
  const { currentOrganization } = useOrganization()
  const notify = useNotification()

  // Journey builder hook - will be initialized with loaded data
  const builder = useJourneyBuilder()

  // Ref for stable access to builder methods (avoids infinite loop in useEffect)
  const builderRef = useRef(builder)
  builderRef.current = builder

  // Entry animation state
  const [isVisible, setIsVisible] = useState(false)
  const [entryAnimationComplete, setEntryAnimationComplete] = useState(false)

  // Collapse sidebar ONLY after entry animation completes (event-driven, no delays)
  useAutoCollapseSidebar(entryAnimationComplete)

  // State
  const [errors, setErrors] = useState<JourneyFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [hasLoaded, setHasLoaded] = useState(false)

  // Job postings state
  const [jobPostings, setJobPostings] = useState<JobPostingSummaryDto[]>([])
  const [isLoadingJobPostings, setIsLoadingJobPostings] = useState(false)

  // Trigger entry animation after mount
  useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(true)
      })
    })
  }, [])

  // Load journey data - only once when org and journeyId are available
  useEffect(() => {
    if (!currentOrganization || !journeyId || hasLoaded) {
      if (!currentOrganization || !journeyId) {
        setIsLoading(false)
      }
      return
    }

    setIsLoading(true)
    setLoadError(null)

    apiClient
      .getJourney(currentOrganization.id, journeyId)
      .then((journey) => {
        const formState = transformToFormState(journey)
        builderRef.current.setFormState(formState)
        setHasLoaded(true)
      })
      .catch((error) => {
        console.error("Failed to load journey:", error)
        setLoadError("Failed to load journey")
      })
      .finally(() => setIsLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentOrganization?.id, journeyId, hasLoaded])

  // Fetch job postings for the organization
  useEffect(() => {
    if (!currentOrganization) return

    setIsLoadingJobPostings(true)
    apiClient
      .getJobPostings(currentOrganization.id)
      .then((response) => setJobPostings(response.data))
      .catch((error) => console.error("Failed to fetch job postings:", error))
      .finally(() => setIsLoadingJobPostings(false))
  }, [currentOrganization])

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

  // Validate form - uses ref to access current builder state
  const validateForm = useCallback((): boolean => {
    const newErrors: JourneyFormErrors = {}

    if (!builderRef.current.formState.name.trim()) {
      newErrors.name = "Journey name is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [])

  // Handle save - uses ref to access current builder state
  const handleSubmit = useCallback(async () => {
    if (!currentOrganization || !journeyId) return

    if (!validateForm()) {
      notify.error(t("journeys.validation.fixErrors"))
      return
    }

    const formState = builderRef.current.formState

    // If journey is ACTIVE, validate config completeness before saving
    // Cannot save incomplete configurations for an active journey
    if (formState.status === "ACTIVE") {
      const validation = validateJourneyForActivation(formState)
      if (!validation.isValid) {
        if (!validation.hasEndStep) {
          notify.error(t("journeys.validation.noEndStep"))
        } else if (validation.hasIncompleteStepConfig) {
          notify.error(t("journeys.validation.cannotSaveActiveIncomplete"))
        } else if (validation.hasIncompleteNotifications) {
          notify.error(t("journeys.validation.incompleteNotifications"))
        } else if (validation.hasDuplicateNotifications) {
          notify.error(t("journeys.validation.duplicateNotifications"))
        }
        return
      }
    }

    setIsSubmitting(true)
    try {
      const jobPostingIds = getJobPostingIdsForApi(formState)

      const updateDto: UpdateJourneyDto = {
        name: formState.name,
        description: formState.description || undefined,
        triggerType: formState.triggerType as JourneyTriggerType,
        triggerConfig: formState.triggerConfig as Record<string, unknown>,
        jobPostingIds,
        // Include steps (END step is required for activation)
        steps: formState.steps.map(transformStepForUpdate),
        // Include trigger notifications
        triggerNotifications: formState.triggerNotifications.map(transformNotificationForUpdate),
      }

      await apiClient.updateJourney(currentOrganization.id, journeyId, updateDto)

      // Show appropriate message based on journey status
      if (formState.status === "ACTIVE") {
        // Warning for ACTIVE journeys - changes apply to future executions only
        notify.success(t("journeys.toasts.savedActiveWarning"))
      } else {
        notify.success(t("journeys.toasts.saved"))
      }
      router.push(`/${locale}/dashboard/journeys`)
    } catch (error) {
      console.error("Failed to save journey:", error)
      notify.error(t("journeys.toasts.saveFailed"))
    } finally {
      setIsSubmitting(false)
    }
  }, [currentOrganization, journeyId, validateForm, notify, router, locale, t])

  // Handle activate - uses ref to access current builder state
  const handleActivate = useCallback(async () => {
    if (!currentOrganization || !journeyId) return

    if (!validateForm()) {
      notify.error(t("journeys.validation.fixErrors"))
      return
    }

    const formState = builderRef.current.formState

    // Check for at least one non-END step
    const hasSteps = formState.steps.some((s) => s.type !== "END")
    if (!hasSteps) {
      notify.error(t("journeys.validation.addAtLeastOneStep"))
      return
    }

    setIsSubmitting(true)
    try {
      // First save changes
      const jobPostingIds = getJobPostingIdsForApi(formState)

      const updateDto: UpdateJourneyDto = {
        name: formState.name,
        description: formState.description || undefined,
        triggerType: formState.triggerType as JourneyTriggerType,
        triggerConfig: formState.triggerConfig as Record<string, unknown>,
        jobPostingIds,
        // Include steps (END step is required for activation)
        steps: formState.steps.map(transformStepForUpdate),
        // Include trigger notifications
        triggerNotifications: formState.triggerNotifications.map(transformNotificationForUpdate),
      }

      await apiClient.updateJourney(currentOrganization.id, journeyId, updateDto)

      // Then activate
      await apiClient.activateJourney(currentOrganization.id, journeyId)

      notify.success(t("journeys.toasts.activated"))
      router.push(`/${locale}/dashboard/journeys`)
    } catch (error) {
      console.error("Failed to activate journey:", error)
      notify.error(t("journeys.toasts.activateFailed"))
    } finally {
      setIsSubmitting(false)
    }
  }, [currentOrganization, journeyId, validateForm, notify, router, locale, t])

  // Handle pause - uses ref to access current builder
  const handlePause = useCallback(async () => {
    if (!currentOrganization || !journeyId) return

    setIsSubmitting(true)
    try {
      await apiClient.pauseJourney(currentOrganization.id, journeyId)
      builderRef.current.setStatus("PAUSED")
      notify.success(t("journeys.toasts.paused"))
    } catch (error) {
      console.error("Failed to pause journey:", error)
      notify.error(t("journeys.toasts.pauseFailed"))
    } finally {
      setIsSubmitting(false)
    }
  }, [currentOrganization, journeyId, notify, t])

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

  // Error state
  if (loadError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-8">
        <div className="text-center">
          <h2 className="mb-2 text-xl font-semibold text-red-600">{t("common.error")}</h2>
          <p className="text-gray-600">{loadError}</p>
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
      {isLoading ? (
        <JourneyEditorSkeletonTemplate />
      ) : (
        <JourneyEditorTemplate
          mode="edit"
          builder={builder}
          errors={errors}
          jobPostings={jobPostings}
          isLoadingJobPostings={isLoadingJobPostings}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          onActivate={handleActivate}
          onPause={handlePause}
        />
      )}
    </div>
  )
}
