import { useCallback, useMemo, useReducer } from "react"

import type { JobPostingSummaryDto } from "@crocova/types"

import type {
  JourneyFormState,
  JourneyNotificationChannel,
  JourneyNotificationFormState,
  JourneyStatus,
  JourneyStepFormState,
  JourneyStepType,
  JourneyTriggerType,
  NotificationTriggerCondition,
  StepConfig,
  TriggerConfig,
  TriggerConfigApplicationReceived,
} from "@/types/journey"
import { createNewNotification, createNewStep, initialJourneyFormState } from "@/types/journey"

// =============================================================================
// ACTION TYPES
// =============================================================================

type JourneyAction =
  // Form-level actions
  | { type: "SET_NAME"; name: string }
  | { type: "SET_DESCRIPTION"; description: string }
  | { type: "SET_STATUS"; status: JourneyStatus }
  | { type: "SET_TRIGGER_TYPE"; triggerType: JourneyTriggerType }
  | { type: "SET_TRIGGER_CONFIG"; config: TriggerConfig }
  | { type: "SET_FORM_STATE"; state: JourneyFormState }
  | { type: "RESET_FORM" }
  // Step actions
  | { type: "ADD_STEP"; step: JourneyStepFormState }
  | { type: "ADD_STEP_AT"; step: JourneyStepFormState; index: number }
  | { type: "UPDATE_STEP"; id: string; updates: Partial<JourneyStepFormState> }
  | { type: "UPDATE_STEP_CONFIG"; id: string; config: StepConfig }
  | { type: "DELETE_STEP"; id: string }
  | { type: "REORDER_STEPS"; activeId: string; overId: string }
  | { type: "TOGGLE_STEP_EXPANDED"; id: string }
  | { type: "TOGGLE_STEP_ENABLED"; id: string }
  | { type: "TOGGLE_STEP_APPROVAL"; id: string }
  // Notification actions
  | { type: "ADD_NOTIFICATION"; stepId: string; notification: JourneyNotificationFormState }
  | {
      type: "UPDATE_NOTIFICATION"
      stepId: string
      notificationId: string
      updates: Partial<JourneyNotificationFormState>
    }
  | { type: "DELETE_NOTIFICATION"; stepId: string; notificationId: string }
  | { type: "TOGGLE_NOTIFICATION_ENABLED"; stepId: string; notificationId: string }
  // Trigger notification actions
  | { type: "ADD_TRIGGER_NOTIFICATION"; notification: JourneyNotificationFormState }
  | {
      type: "UPDATE_TRIGGER_NOTIFICATION"
      notificationId: string
      updates: Partial<JourneyNotificationFormState>
    }
  | { type: "DELETE_TRIGGER_NOTIFICATION"; notificationId: string }
  | { type: "TOGGLE_TRIGGER_NOTIFICATION_ENABLED"; notificationId: string }

// =============================================================================
// HELPERS
// =============================================================================

function arrayMove<T>(array: T[], fromIndex: number, toIndex: number): T[] {
  const newArray = [...array]
  const [item] = newArray.splice(fromIndex, 1)
  newArray.splice(toIndex, 0, item)
  return newArray
}

function updateStepOrders(steps: JourneyStepFormState[]): JourneyStepFormState[] {
  return steps.map((step, index) => ({ ...step, order: index }))
}

// =============================================================================
// REDUCER
// =============================================================================

function journeyReducer(state: JourneyFormState, action: JourneyAction): JourneyFormState {
  switch (action.type) {
    // Form-level actions
    case "SET_NAME":
      return { ...state, name: action.name }

    case "SET_DESCRIPTION":
      return { ...state, description: action.description }

    case "SET_STATUS":
      return { ...state, status: action.status }

    case "SET_TRIGGER_TYPE":
      return { ...state, triggerType: action.triggerType }

    case "SET_TRIGGER_CONFIG":
      return { ...state, triggerConfig: action.config }

    case "SET_FORM_STATE":
      return action.state

    case "RESET_FORM":
      return initialJourneyFormState

    // Step actions
    case "ADD_STEP": {
      // Set correct order based on current array length
      const stepWithOrder = { ...action.step, order: state.steps.length }
      return { ...state, steps: [...state.steps, stepWithOrder] }
    }

    case "ADD_STEP_AT": {
      const newSteps = [
        ...state.steps.slice(0, action.index),
        action.step,
        ...state.steps.slice(action.index),
      ]
      return { ...state, steps: updateStepOrders(newSteps) }
    }

    case "UPDATE_STEP":
      return {
        ...state,
        steps: state.steps.map((step) =>
          step.id === action.id ? { ...step, ...action.updates } : step
        ),
      }

    case "UPDATE_STEP_CONFIG":
      return {
        ...state,
        steps: state.steps.map((step) =>
          step.id === action.id ? { ...step, config: action.config } : step
        ),
      }

    case "DELETE_STEP": {
      const filteredSteps = state.steps.filter((step) => step.id !== action.id)
      return { ...state, steps: updateStepOrders(filteredSteps) }
    }

    case "REORDER_STEPS": {
      const oldIndex = state.steps.findIndex((s) => s.id === action.activeId)
      const newIndex = state.steps.findIndex((s) => s.id === action.overId)
      if (oldIndex === -1 || newIndex === -1) return state
      const reorderedSteps = arrayMove(state.steps, oldIndex, newIndex)
      return { ...state, steps: updateStepOrders(reorderedSteps) }
    }

    case "TOGGLE_STEP_EXPANDED":
      return {
        ...state,
        steps: state.steps.map((step) =>
          step.id === action.id ? { ...step, isExpanded: !step.isExpanded } : step
        ),
      }

    case "TOGGLE_STEP_ENABLED":
      return {
        ...state,
        steps: state.steps.map((step) =>
          step.id === action.id ? { ...step, isEnabled: !step.isEnabled } : step
        ),
      }

    case "TOGGLE_STEP_APPROVAL":
      return {
        ...state,
        steps: state.steps.map((step) =>
          step.id === action.id ? { ...step, requiresApproval: !step.requiresApproval } : step
        ),
      }

    // Notification actions
    case "ADD_NOTIFICATION":
      return {
        ...state,
        steps: state.steps.map((step) => {
          if (step.id !== action.stepId) return step
          return {
            ...step,
            notifications: [...step.notifications, action.notification],
          }
        }),
      }

    case "UPDATE_NOTIFICATION":
      return {
        ...state,
        steps: state.steps.map((step) => {
          if (step.id !== action.stepId) return step
          return {
            ...step,
            notifications: step.notifications.map((notif) =>
              notif.id === action.notificationId ? { ...notif, ...action.updates } : notif
            ),
          }
        }),
      }

    case "DELETE_NOTIFICATION":
      return {
        ...state,
        steps: state.steps.map((step) => {
          if (step.id !== action.stepId) return step
          return {
            ...step,
            notifications: step.notifications.filter((notif) => notif.id !== action.notificationId),
          }
        }),
      }

    case "TOGGLE_NOTIFICATION_ENABLED":
      return {
        ...state,
        steps: state.steps.map((step) => {
          if (step.id !== action.stepId) return step
          return {
            ...step,
            notifications: step.notifications.map((notif) =>
              notif.id === action.notificationId ? { ...notif, isEnabled: !notif.isEnabled } : notif
            ),
          }
        }),
      }

    // Trigger notification actions
    case "ADD_TRIGGER_NOTIFICATION":
      return {
        ...state,
        triggerNotifications: [...state.triggerNotifications, action.notification],
      }

    case "UPDATE_TRIGGER_NOTIFICATION":
      return {
        ...state,
        triggerNotifications: state.triggerNotifications.map((notif) =>
          notif.id === action.notificationId ? { ...notif, ...action.updates } : notif
        ),
      }

    case "DELETE_TRIGGER_NOTIFICATION":
      return {
        ...state,
        triggerNotifications: state.triggerNotifications.filter(
          (notif) => notif.id !== action.notificationId
        ),
      }

    case "TOGGLE_TRIGGER_NOTIFICATION_ENABLED":
      return {
        ...state,
        triggerNotifications: state.triggerNotifications.map((notif) =>
          notif.id === action.notificationId ? { ...notif, isEnabled: !notif.isEnabled } : notif
        ),
      }

    default:
      return state
  }
}

// =============================================================================
// HOOK
// =============================================================================

export function useJourneyBuilder(initialState: JourneyFormState = initialJourneyFormState) {
  const [formState, dispatch] = useReducer(journeyReducer, initialState)

  // Form-level actions
  const setName = useCallback((name: string) => {
    dispatch({ type: "SET_NAME", name })
  }, [])

  const setDescription = useCallback((description: string) => {
    dispatch({ type: "SET_DESCRIPTION", description })
  }, [])

  const setStatus = useCallback((status: JourneyStatus) => {
    dispatch({ type: "SET_STATUS", status })
  }, [])

  const setTriggerType = useCallback((triggerType: JourneyTriggerType) => {
    dispatch({ type: "SET_TRIGGER_TYPE", triggerType })
  }, [])

  const setTriggerConfig = useCallback((config: TriggerConfig) => {
    dispatch({ type: "SET_TRIGGER_CONFIG", config })
  }, [])

  const setFormState = useCallback((state: JourneyFormState) => {
    dispatch({ type: "SET_FORM_STATE", state })
  }, [])

  const resetForm = useCallback(() => {
    dispatch({ type: "RESET_FORM" })
  }, [])

  // Step actions
  const addStep = useCallback((stepType: JourneyStepType): string => {
    const step = createNewStep(stepType, 0) // order will be set by reducer
    dispatch({ type: "ADD_STEP", step })
    return step.id
  }, [])

  const addStepAt = useCallback((stepType: JourneyStepType, index: number): string => {
    const step = createNewStep(stepType, index)
    dispatch({ type: "ADD_STEP_AT", step, index })
    return step.id
  }, [])

  const updateStep = useCallback((id: string, updates: Partial<JourneyStepFormState>) => {
    dispatch({ type: "UPDATE_STEP", id, updates })
  }, [])

  const updateStepConfig = useCallback((id: string, config: StepConfig) => {
    dispatch({ type: "UPDATE_STEP_CONFIG", id, config })
  }, [])

  const deleteStep = useCallback((id: string) => {
    dispatch({ type: "DELETE_STEP", id })
  }, [])

  const reorderSteps = useCallback((activeId: string, overId: string) => {
    dispatch({ type: "REORDER_STEPS", activeId, overId })
  }, [])

  const toggleStepExpanded = useCallback((id: string) => {
    dispatch({ type: "TOGGLE_STEP_EXPANDED", id })
  }, [])

  const toggleStepEnabled = useCallback((id: string) => {
    dispatch({ type: "TOGGLE_STEP_ENABLED", id })
  }, [])

  const toggleStepApproval = useCallback((id: string) => {
    dispatch({ type: "TOGGLE_STEP_APPROVAL", id })
  }, [])

  // Notification actions
  const addNotification = useCallback(
    (
      stepId: string,
      channel: JourneyNotificationChannel = "EMAIL",
      triggerOn?: NotificationTriggerCondition
    ): string => {
      const notification = createNewNotification(channel, triggerOn)
      dispatch({ type: "ADD_NOTIFICATION", stepId, notification })
      return notification.id
    },
    []
  )

  const updateNotification = useCallback(
    (stepId: string, notificationId: string, updates: Partial<JourneyNotificationFormState>) => {
      dispatch({ type: "UPDATE_NOTIFICATION", stepId, notificationId, updates })
    },
    []
  )

  const deleteNotification = useCallback((stepId: string, notificationId: string) => {
    dispatch({ type: "DELETE_NOTIFICATION", stepId, notificationId })
  }, [])

  const toggleNotificationEnabled = useCallback((stepId: string, notificationId: string) => {
    dispatch({ type: "TOGGLE_NOTIFICATION_ENABLED", stepId, notificationId })
  }, [])

  // Trigger notification actions
  const addTriggerNotification = useCallback(
    (
      channel: JourneyNotificationChannel = "EMAIL",
      triggerOn?: NotificationTriggerCondition
    ): string => {
      const notification = createNewNotification(channel, triggerOn)
      dispatch({ type: "ADD_TRIGGER_NOTIFICATION", notification })
      return notification.id
    },
    []
  )

  const updateTriggerNotification = useCallback(
    (notificationId: string, updates: Partial<JourneyNotificationFormState>) => {
      dispatch({ type: "UPDATE_TRIGGER_NOTIFICATION", notificationId, updates })
    },
    []
  )

  const deleteTriggerNotification = useCallback((notificationId: string) => {
    dispatch({ type: "DELETE_TRIGGER_NOTIFICATION", notificationId })
  }, [])

  const toggleTriggerNotificationEnabled = useCallback((notificationId: string) => {
    dispatch({ type: "TOGGLE_TRIGGER_NOTIFICATION_ENABLED", notificationId })
  }, [])

  // Compute effective name based on form state and job postings
  const getEffectiveName = useCallback(
    (jobPostings: JobPostingSummaryDto[]): string => {
      // If name is explicitly set, use it
      if (formState.name.trim()) return formState.name

      // Generate default based on trigger config
      if (formState.triggerType === "APPLICATION_RECEIVED") {
        const triggerConfig = formState.triggerConfig as TriggerConfigApplicationReceived
        const selectedIds = triggerConfig.jobPostingIds || []

        if (selectedIds.length === 1) {
          const jp = jobPostings.find((j) => j.id === selectedIds[0])
          if (jp) return `Journey for ${jp.title}`
        }
        if (selectedIds.length > 1) {
          return `Journey for ${selectedIds.length} positions`
        }
      }

      return "" // No valid name
    },
    [formState.name, formState.triggerType, formState.triggerConfig]
  )

  // Set name only if currently empty
  const setNameIfEmpty = useCallback(
    (name: string) => {
      if (!formState.name.trim() && name) {
        dispatch({ type: "SET_NAME", name })
      }
    },
    [formState.name]
  )

  // Memoize the return object to prevent unnecessary re-renders in consumers
  return useMemo(
    () => ({
      formState,
      // Form actions
      setName,
      setDescription,
      setStatus,
      setTriggerType,
      setTriggerConfig,
      setFormState,
      resetForm,
      // Name helpers
      getEffectiveName,
      setNameIfEmpty,
      // Step actions
      addStep,
      addStepAt,
      updateStep,
      updateStepConfig,
      deleteStep,
      reorderSteps,
      toggleStepExpanded,
      toggleStepEnabled,
      toggleStepApproval,
      // Notification actions
      addNotification,
      updateNotification,
      deleteNotification,
      toggleNotificationEnabled,
      // Trigger notification actions
      addTriggerNotification,
      updateTriggerNotification,
      deleteTriggerNotification,
      toggleTriggerNotificationEnabled,
    }),
    [
      formState,
      setName,
      setDescription,
      setStatus,
      setTriggerType,
      setTriggerConfig,
      setFormState,
      resetForm,
      getEffectiveName,
      setNameIfEmpty,
      addStep,
      addStepAt,
      updateStep,
      updateStepConfig,
      deleteStep,
      reorderSteps,
      toggleStepExpanded,
      toggleStepEnabled,
      toggleStepApproval,
      addNotification,
      updateNotification,
      deleteNotification,
      toggleNotificationEnabled,
      addTriggerNotification,
      updateTriggerNotification,
      deleteTriggerNotification,
      toggleTriggerNotificationEnabled,
    ]
  )
}

export type JourneyBuilderReturn = ReturnType<typeof useJourneyBuilder>
