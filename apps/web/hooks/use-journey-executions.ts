"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { ApplicationCardData } from "@/components/ui-v3/molecules/application-card"
import { KanbanColumnData } from "@/components/ui-v3/molecules/kanban-column"
import { apiClient } from "@/lib/api/client"
import type {
  JourneyExecutionsResponse,
  JourneyNotificationChannel,
  JourneyNotificationFormState,
  JourneyStepFormState,
  JourneyStepSummary,
  JourneyStepType,
  JourneyTriggerType,
  NotificationTriggerCondition,
} from "@/types/journey"
import { STEP_TYPE_META } from "@/types/journey"

// Auto-refresh interval (30 seconds)
const REFRESH_INTERVAL_MS = 30000

interface UseJourneyExecutionsResult {
  columns: KanbanColumnData[]
  pipelineSteps: JourneyStepFormState[]
  journeyName: string
  triggerType: JourneyTriggerType
  jobPostingsCount: number
  triggerNotifications: JourneyNotificationFormState[]
  isLoading: boolean
  error: Error | null
  approve: (executionId: string, notes?: string) => Promise<void>
  reject: (executionId: string, notes?: string) => Promise<void>
  refresh: () => Promise<void>
}

/**
 * Transform API response to kanban columns format
 */
function transformToKanbanColumns(response: JourneyExecutionsResponse): KanbanColumnData[] {
  // Filter out END step and APPLICATION_RECEIVED (trigger step) - they're not columns in kanban
  const stepColumns: KanbanColumnData[] = response.steps
    .filter((step) => step.type !== "END" && step.type !== "APPLICATION_RECEIVED")
    .map((step) => ({
      id: step.id,
      name: step.name,
      type: "step" as const,
      stepType: step.type as JourneyStepType,
      requiresApproval: step.requiresApproval,
      applications: [],
    }))

  // Create Completed and Uncompleted columns
  const completedColumn: KanbanColumnData = {
    id: "completed",
    name: "Journey Completed",
    type: "completed",
    applications: [],
  }

  const uncompletedColumn: KanbanColumnData = {
    id: "uncompleted",
    name: "Journey Uncompleted",
    type: "uncompleted",
    applications: [],
  }

  const unknownColumn: KanbanColumnData = {
    id: "unknown",
    name: "Unknown Step",
    type: "unknown",
    applications: [],
  }

  // Group executions into columns
  for (const exec of response.executions) {
    const card: ApplicationCardData = {
      id: exec.id,
      applicantName: exec.applicantName,
      applicantEmail: exec.applicantEmail,
      status: exec.status,
      stepType: exec.currentStepType,
      stepOutput: exec.stepOutput,
      startedAt: exec.startedAt,
      requiresApproval: exec.requiresApproval,
      resumeUrl: exec.resumeUrl,
      resumeFileName: exec.resumeFileName,
      requiresHumanReview: exec.requiresHumanReview,
    }

    // Determine which column this execution belongs to
    if (exec.status === "COMPLETED") {
      completedColumn.applications.push(card)
    } else if (
      exec.status === "FAILED" ||
      exec.status === "CANCELLED" ||
      exec.status === "TIMED_OUT"
    ) {
      uncompletedColumn.applications.push(card)
    } else {
      // Find the step column by currentStepId
      const col = stepColumns.find((c) => c.id === exec.currentStepId)
      if (col) {
        col.applications.push(card)
      } else {
        console.warn(
          `Execution ${exec.id} has no matching step column (currentStepId: ${exec.currentStepId})`
        )
        unknownColumn.applications.push(card)
      }
    }
  }

  // Only include unknownColumn if it has applications
  return [
    ...stepColumns,
    completedColumn,
    uncompletedColumn,
    ...(unknownColumn.applications.length > 0 ? [unknownColumn] : []),
  ]
}

/**
 * Map backend trigger condition to frontend type
 */
function mapTriggerCondition(triggerOn: string): NotificationTriggerCondition {
  if (triggerOn === "SUCCESS") return "success"
  if (triggerOn === "FAILURE") return "failure"
  return "both"
}

/**
 * Transform notification from API to form state format
 */
function transformNotification(
  n: JourneyStepSummary["notifications"][number]
): JourneyNotificationFormState {
  const channel = n.channel as JourneyNotificationChannel
  const config = n.config || {}

  return {
    id: n.id,
    channel,
    triggerOn: mapTriggerCondition(n.triggerOn),
    isEnabled: n.isEnabled,
    emailConfig:
      channel === "EMAIL"
        ? (config as unknown as JourneyNotificationFormState["emailConfig"])
        : undefined,
    slackConfig:
      channel === "SLACK"
        ? (config as unknown as JourneyNotificationFormState["slackConfig"])
        : undefined,
    linearConfig:
      channel === "LINEAR"
        ? (config as unknown as JourneyNotificationFormState["linearConfig"])
        : undefined,
  }
}

/**
 * Transform step summaries to form state format for pipeline display
 */
function transformToPipelineSteps(steps: JourneyStepSummary[]): JourneyStepFormState[] {
  const transformedSteps = steps.map((step, index) => ({
    id: step.id,
    name: step.name,
    type: step.type as JourneyStepType,
    order: index,
    config: {},
    isEnabled: step.isEnabled,
    isExpanded: false,
    requiresApproval: step.requiresApproval,
    notifications: step.notifications?.map(transformNotification) || [],
  }))

  // Add END step for visual completeness (UI-only, matches editor behavior)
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

  return transformedSteps
}

/**
 * Hook to fetch and manage journey executions for kanban board
 */
export function useJourneyExecutions(
  organizationId: string | undefined,
  journeyId: string | undefined
): UseJourneyExecutionsResult {
  const [data, setData] = useState<JourneyExecutionsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  // Fetch executions from API
  const fetchExecutions = useCallback(async () => {
    if (!organizationId || !journeyId) {
      setIsLoading(false)
      return
    }

    try {
      const response = await apiClient.getJourneyExecutions(organizationId, journeyId)
      setData(response)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Failed to fetch executions"))
    } finally {
      setIsLoading(false)
    }
  }, [organizationId, journeyId])

  // Initial fetch
  useEffect(() => {
    fetchExecutions()
  }, [fetchExecutions])

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!organizationId || !journeyId) return

    const interval = setInterval(() => {
      fetchExecutions()
    }, REFRESH_INTERVAL_MS)

    return () => clearInterval(interval)
  }, [organizationId, journeyId, fetchExecutions])

  // Transform data to kanban columns
  const columns = useMemo(() => {
    if (!data) return []
    return transformToKanbanColumns(data)
  }, [data])

  // Transform steps to pipeline format
  const pipelineSteps = useMemo(() => {
    if (!data) return []
    return transformToPipelineSteps(data.steps)
  }, [data])

  // Approve execution
  const approve = useCallback(
    async (executionId: string, notes?: string) => {
      console.log("[DEBUG] approve() called", { organizationId, journeyId, executionId, notes })

      if (!organizationId || !journeyId) {
        console.error("[DEBUG] approve() - missing org or journey ID")
        throw new Error("Organization or journey not available")
      }

      console.log("[DEBUG] Calling apiClient.approveExecution...")
      await apiClient.approveExecution(organizationId, journeyId, executionId, { notes })
      console.log("[DEBUG] apiClient.approveExecution completed, refreshing...")
      // Refresh after approval
      await fetchExecutions()
      console.log("[DEBUG] fetchExecutions completed")
    },
    [organizationId, journeyId, fetchExecutions]
  )

  // Reject execution
  const reject = useCallback(
    async (executionId: string, notes?: string) => {
      console.log("[DEBUG] reject() called", { organizationId, journeyId, executionId, notes })

      if (!organizationId || !journeyId) {
        console.error("[DEBUG] reject() - missing org or journey ID")
        throw new Error("Organization or journey not available")
      }

      console.log("[DEBUG] Calling apiClient.rejectExecution...")
      await apiClient.rejectExecution(organizationId, journeyId, executionId, { notes })
      console.log("[DEBUG] apiClient.rejectExecution completed, refreshing...")
      // Refresh after rejection
      await fetchExecutions()
      console.log("[DEBUG] fetchExecutions completed")
    },
    [organizationId, journeyId, fetchExecutions]
  )

  return {
    columns,
    pipelineSteps,
    journeyName: data?.journeyName || "",
    triggerType: data?.triggerType || "APPLICATION_RECEIVED",
    jobPostingsCount: data?.jobPostingsCount || 0,
    triggerNotifications: data?.triggerNotifications?.map(transformNotification) || [],
    isLoading,
    error,
    approve,
    reject,
    refresh: fetchExecutions,
  }
}
