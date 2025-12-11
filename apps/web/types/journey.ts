// =============================================================================
// JOURNEY TYPES - Frontend Form State and UI Types
// =============================================================================

// Journey status enum (mirroring backend)
export type JourneyStatus = "DRAFT" | "ACTIVE" | "PAUSED" | "ARCHIVED"

// Trigger types
export type JourneyTriggerType = "APPLICATION_RECEIVED" | "APPLICATION_STATUS_CHANGED" | "MANUAL"

// Step types (AI-powered screening flow)
export type JourneyStepType =
  | "ANALYZE_CV"
  | "AI_SCREEN_CALL"
  | "AI_SCREEN_VIDEO"
  | "HIRING_MANAGER_SCREEN"
  | "END"

// Notification channels
export type JourneyNotificationChannel = "EMAIL" | "SLACK" | "LINEAR"

// Notification trigger conditions
export type NotificationTriggerCondition = "success" | "failure" | "both"

// Notification recipients
export type JourneyNotificationRecipient =
  | "APPLICANT"
  | "HIRING_MANAGER"
  | "TEAM_MEMBERS"
  | "CUSTOM_EMAIL"

// Application status (for status update step)
export type ApplicationStatus =
  | "PENDING"
  | "REVIEWING"
  | "INTERVIEW"
  | "OFFERED"
  | "REJECTED"
  | "HIRED"
  | "WITHDRAWN"

// =============================================================================
// TRIGGER CONFIG
// =============================================================================

export interface TriggerConfigApplicationReceived {
  jobPostingIds?: string[]
  allJobPostings: boolean
}

export interface TriggerConfigStatusChanged {
  statusFrom?: ApplicationStatus
  statusTo?: ApplicationStatus
}

export type TriggerConfig =
  | TriggerConfigApplicationReceived
  | TriggerConfigStatusChanged
  | Record<string, never>

// =============================================================================
// STEP CONFIGURATIONS
// =============================================================================

export interface AnalyzeCVConfig {
  scoreThreshold?: number // Minimum score to pass (0-100)
  criteria?: string[] // Custom evaluation criteria
}

export interface AIScreenCallConfig {
  duration?: number // Max call duration in minutes
  questions?: string[] // Custom screening questions
  language?: string
}

export interface AIScreenVideoConfig {
  duration?: number // Max video duration in minutes
  questions?: string[] // Custom screening questions
  recordVideo?: boolean
}

export interface HiringManagerScreenConfig {
  hiringManagerId?: string // Assigned hiring manager
  duration?: number // Meeting duration in minutes
  meetingType?: "in_person" | "video_call" | "phone"
}

// No configuration needed - marks the end of the journey
export type EndStepConfig = Record<string, never>

export type StepConfig =
  | AnalyzeCVConfig
  | AIScreenCallConfig
  | AIScreenVideoConfig
  | HiringManagerScreenConfig
  | EndStepConfig

// =============================================================================
// NOTIFICATION CHANNEL CONFIGURATIONS
// =============================================================================

// Email notification configuration
export interface EmailNotificationConfig {
  recipient: JourneyNotificationRecipient
  customEmail?: string
  templateId?: string
  templateName?: string
  subject?: string
  senderAccountId?: string // Connected Gmail account to send from
}

// Slack notification configuration
export interface SlackNotificationConfig {
  workspaceId: string
  channelId: string
  channelName?: string
  messageTemplate?: string
  mentionUsers?: string[]
  includeApplicantDetails?: boolean
  includeStepResults?: boolean
}

// Linear notification configuration
export interface LinearNotificationConfig {
  teamId: string
  teamName?: string
  projectId?: string
  projectName?: string
  issueTitle?: string
  issueDescription?: string
  labels?: string[]
  priority?: 0 | 1 | 2 | 3 | 4 // Linear priority levels (0=no priority, 1=urgent, 4=low)
  assigneeId?: string
  assigneeName?: string
}

// =============================================================================
// NOTIFICATION FORM STATE
// =============================================================================

export interface JourneyNotificationFormState {
  id: string
  channel: JourneyNotificationChannel
  triggerOn: NotificationTriggerCondition
  isEnabled: boolean
  // Channel-specific configurations
  emailConfig?: EmailNotificationConfig
  slackConfig?: SlackNotificationConfig
  linearConfig?: LinearNotificationConfig
}

// =============================================================================
// STEP FORM STATE
// =============================================================================

export interface JourneyStepFormState {
  id: string
  name: string
  type: JourneyStepType
  order: number
  config: StepConfig
  isEnabled: boolean
  isExpanded: boolean
  notifications: JourneyNotificationFormState[]
}

// =============================================================================
// JOURNEY FORM STATE
// =============================================================================

export interface JourneyFormState {
  id?: string
  name: string
  description: string
  status: JourneyStatus
  triggerType: JourneyTriggerType
  triggerConfig: TriggerConfig
  triggerNotifications: JourneyNotificationFormState[]
  steps: JourneyStepFormState[]
}

// =============================================================================
// VALIDATION ERRORS
// =============================================================================

export interface JourneyStepErrors {
  name?: string
  config?: string
  notifications?: Record<string, string>
}

export interface JourneyFormErrors {
  name?: string
  description?: string
  trigger?: string
  steps?: Record<string, JourneyStepErrors>
}

// =============================================================================
// LIST FILTERS
// =============================================================================

export interface JourneyListFilters {
  status: JourneyStatus | "ALL"
  search: string
}

// =============================================================================
// STEP TYPE METADATA (for UI)
// =============================================================================

export interface StepTypeMeta {
  type: JourneyStepType
  label: string
  description: string
  icon: string
  color: string
  colorClass: string
}

export const STEP_TYPE_META: Record<JourneyStepType, StepTypeMeta> = {
  ANALYZE_CV: {
    type: "ANALYZE_CV",
    label: "Analyze CV",
    description: "AI-powered resume analysis and scoring",
    icon: "brain",
    color: "#F59E0B",
    colorClass: "bg-amber-100 text-amber-700",
  },
  AI_SCREEN_CALL: {
    type: "AI_SCREEN_CALL",
    label: "AI Phone Screen",
    description: "Automated voice screening powered by AI",
    icon: "phone",
    color: "#3B82F6",
    colorClass: "bg-blue-100 text-blue-700",
  },
  AI_SCREEN_VIDEO: {
    type: "AI_SCREEN_VIDEO",
    label: "AI Video Screen",
    description: "Automated video interview powered by AI",
    icon: "video",
    color: "#06B6D4",
    colorClass: "bg-cyan-100 text-cyan-700",
  },
  HIRING_MANAGER_SCREEN: {
    type: "HIRING_MANAGER_SCREEN",
    label: "Hiring Manager Screen",
    description: "Live interview with the hiring manager",
    icon: "users",
    color: "#10B981",
    colorClass: "bg-green-100 text-green-700",
  },
  END: {
    type: "END",
    label: "End Journey",
    description: "Mark the end of the screening flow",
    icon: "check-circle",
    color: "#6B7280",
    colorClass: "bg-gray-100 text-gray-700",
  },
}

// =============================================================================
// TRIGGER TYPE METADATA (for UI)
// =============================================================================

export interface TriggerTypeMeta {
  type: JourneyTriggerType
  label: string
  description: string
}

export const TRIGGER_TYPE_META: Record<JourneyTriggerType, TriggerTypeMeta> = {
  APPLICATION_RECEIVED: {
    type: "APPLICATION_RECEIVED",
    label: "Application Received",
    description: "Triggers when a new job application is submitted",
  },
  APPLICATION_STATUS_CHANGED: {
    type: "APPLICATION_STATUS_CHANGED",
    label: "Status Changed",
    description: "Triggers when an application status changes",
  },
  MANUAL: {
    type: "MANUAL",
    label: "Manual Trigger",
    description: "Manually start this journey for specific applications",
  },
}

// =============================================================================
// STATUS DISPLAY (for UI)
// =============================================================================

export interface StatusMeta {
  label: string
  colorClass: string
}

export const JOURNEY_STATUS_META: Record<JourneyStatus, StatusMeta> = {
  DRAFT: {
    label: "Draft",
    colorClass: "bg-amber-100 text-amber-700",
  },
  ACTIVE: {
    label: "Active",
    colorClass: "bg-green-100 text-green-700",
  },
  PAUSED: {
    label: "Paused",
    colorClass: "bg-gray-100 text-gray-700",
  },
  ARCHIVED: {
    label: "Archived",
    colorClass: "bg-red-100 text-red-700",
  },
}

export const APPLICATION_STATUS_META: Record<ApplicationStatus, StatusMeta> = {
  PENDING: { label: "Pending", colorClass: "bg-amber-100 text-amber-700" },
  REVIEWING: { label: "Reviewing", colorClass: "bg-blue-100 text-blue-700" },
  INTERVIEW: { label: "Interview", colorClass: "bg-purple-100 text-purple-700" },
  OFFERED: { label: "Offered", colorClass: "bg-cyan-100 text-cyan-700" },
  REJECTED: { label: "Rejected", colorClass: "bg-red-100 text-red-700" },
  HIRED: { label: "Hired", colorClass: "bg-green-100 text-green-700" },
  WITHDRAWN: { label: "Withdrawn", colorClass: "bg-gray-100 text-gray-700" },
}

// =============================================================================
// NOTIFICATION CHANNEL METADATA (for UI)
// =============================================================================

export interface NotificationChannelMeta {
  channel: JourneyNotificationChannel
  label: string
  description: string
  icon: string
  color: string
  colorClass: string
}

export const NOTIFICATION_CHANNEL_META: Record<
  JourneyNotificationChannel,
  NotificationChannelMeta
> = {
  EMAIL: {
    channel: "EMAIL",
    label: "Email",
    description: "Send email notification",
    icon: "mail",
    color: "#3B82F6",
    colorClass: "bg-blue-100 text-blue-700",
  },
  SLACK: {
    channel: "SLACK",
    label: "Slack",
    description: "Post to Slack channel",
    icon: "slack",
    color: "#4A154B",
    colorClass: "bg-purple-100 text-purple-700",
  },
  LINEAR: {
    channel: "LINEAR",
    label: "Linear",
    description: "Create Linear issue",
    icon: "linear",
    color: "#5E6AD2",
    colorClass: "bg-indigo-100 text-indigo-700",
  },
}

export interface NotificationTriggerMeta {
  label: string
  colorClass: string
  borderClass: string
}

export const NOTIFICATION_TRIGGER_META: Record<
  NotificationTriggerCondition,
  NotificationTriggerMeta
> = {
  success: {
    label: "On Success",
    colorClass: "bg-green-100 text-green-700",
    borderClass: "border-l-green-500",
  },
  failure: {
    label: "On Failure",
    colorClass: "bg-red-100 text-red-700",
    borderClass: "border-l-red-500",
  },
  both: {
    label: "Always",
    colorClass: "bg-gray-100 text-gray-700",
    borderClass: "border-l-gray-400",
  },
}

// =============================================================================
// INITIAL STATES
// =============================================================================

export const initialJourneyFormState: JourneyFormState = {
  name: "",
  description: "",
  status: "DRAFT",
  triggerType: "APPLICATION_RECEIVED",
  triggerConfig: { allJobPostings: false, jobPostingIds: [] },
  triggerNotifications: [],
  steps: [
    {
      id: "step-end-default",
      name: STEP_TYPE_META.END.label,
      type: "END",
      order: 0,
      config: {},
      isEnabled: true,
      isExpanded: false,
      notifications: [],
    },
  ],
}

export const createDefaultStepConfig = (type: JourneyStepType): StepConfig => {
  switch (type) {
    case "ANALYZE_CV":
      return {
        scoreThreshold: 70,
        criteria: [],
      } as AnalyzeCVConfig
    case "AI_SCREEN_CALL":
      return {
        duration: 15,
        questions: [],
        language: "en",
      } as AIScreenCallConfig
    case "AI_SCREEN_VIDEO":
      return {
        duration: 20,
        questions: [],
        recordVideo: true,
      } as AIScreenVideoConfig
    case "HIRING_MANAGER_SCREEN":
      return {
        duration: 30,
        meetingType: "video_call",
      } as HiringManagerScreenConfig
    case "END":
      return {} as EndStepConfig
    default:
      return {} as StepConfig
  }
}

export const createNewStep = (type: JourneyStepType, order: number): JourneyStepFormState => ({
  id: `step-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
  name: STEP_TYPE_META[type].label,
  type,
  order,
  config: createDefaultStepConfig(type),
  isEnabled: true,
  isExpanded: true,
  notifications: [],
})

export const createNewNotification = (
  channel: JourneyNotificationChannel = "EMAIL",
  triggerOn: NotificationTriggerCondition = "success"
): JourneyNotificationFormState => {
  const base = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    channel,
    triggerOn,
    isEnabled: true,
  }

  switch (channel) {
    case "EMAIL":
      return {
        ...base,
        emailConfig: {
          recipient: "APPLICANT",
        },
      }
    case "SLACK":
      return {
        ...base,
        slackConfig: {
          workspaceId: "",
          channelId: "",
          includeApplicantDetails: true,
          includeStepResults: true,
        },
      }
    case "LINEAR":
      return {
        ...base,
        linearConfig: {
          teamId: "",
          priority: 2,
        },
      }
    default:
      return base
  }
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export const getStepSummary = (step: JourneyStepFormState): string => {
  switch (step.type) {
    case "ANALYZE_CV": {
      const config = step.config as AnalyzeCVConfig
      return config.scoreThreshold
        ? `Score threshold: ${config.scoreThreshold}%`
        : "AI-powered resume analysis"
    }
    case "AI_SCREEN_CALL": {
      const config = step.config as AIScreenCallConfig
      return config.duration ? `${config.duration} min voice screening` : "Automated phone screen"
    }
    case "AI_SCREEN_VIDEO": {
      const config = step.config as AIScreenVideoConfig
      return config.duration ? `${config.duration} min video interview` : "Automated video screen"
    }
    case "HIRING_MANAGER_SCREEN": {
      const config = step.config as HiringManagerScreenConfig
      const meetingLabel =
        config.meetingType === "in_person"
          ? "In-person"
          : config.meetingType === "phone"
            ? "Phone call"
            : "Video call"
      return config.duration ? `${meetingLabel} · ${config.duration} min` : "Live interview"
    }
    case "END":
      return "Journey complete"
    default:
      return "Configure step"
  }
}

/**
 * Check if an email notification is a duplicate of another in the same list.
 * Duplicates are defined as having the same templateId AND same recipient.
 * For CUSTOM_EMAIL recipients, the customEmail must also match.
 */
export function isDuplicateEmailNotification(
  notification: JourneyNotificationFormState,
  allNotifications: JourneyNotificationFormState[]
): boolean {
  // Only check EMAIL notifications with a template configured
  if (notification.channel !== "EMAIL" || !notification.emailConfig?.templateId) {
    return false
  }

  const { templateId, recipient, customEmail } = notification.emailConfig

  return allNotifications.some((other) => {
    // Skip self and non-email notifications
    if (other.id === notification.id || other.channel !== "EMAIL" || !other.emailConfig) {
      return false
    }

    const sameTemplate = other.emailConfig.templateId === templateId
    const sameRecipient = other.emailConfig.recipient === recipient
    // For custom email, also check the email address matches
    const sameCustomEmail =
      recipient !== "CUSTOM_EMAIL" || other.emailConfig.customEmail === customEmail

    return sameTemplate && sameRecipient && sameCustomEmail
  })
}

/**
 * Check if a notification is fully configured based on its channel type.
 */
export function isNotificationConfigured(notification: JourneyNotificationFormState): boolean {
  switch (notification.channel) {
    case "EMAIL":
      return !!(
        notification.emailConfig?.senderAccountId &&
        notification.emailConfig?.recipient &&
        notification.emailConfig?.templateId &&
        (notification.emailConfig?.recipient !== "CUSTOM_EMAIL" ||
          notification.emailConfig?.customEmail)
      )
    case "SLACK":
    case "LINEAR":
      return true // Coming soon, always valid for now
    default:
      return true
  }
}

/**
 * Validation result for journey activation readiness.
 */
export interface JourneyValidationResult {
  isValid: boolean
  hasEndStep: boolean
  hasIncompleteNotifications: boolean
  hasDuplicateNotifications: boolean
}

/**
 * Validate if a journey is ready to be activated.
 * Checks for: END step, incomplete notifications, duplicate notifications.
 */
export function validateJourneyForActivation(formState: JourneyFormState): JourneyValidationResult {
  const hasEndStep = formState.steps.some((s) => s.type === "END")

  let hasIncompleteNotifications = false
  let hasDuplicateNotifications = false

  // Check trigger notifications
  for (const n of formState.triggerNotifications) {
    if (!isNotificationConfigured(n)) hasIncompleteNotifications = true
    if (isDuplicateEmailNotification(n, formState.triggerNotifications))
      hasDuplicateNotifications = true
  }

  // Check step notifications
  for (const step of formState.steps) {
    for (const n of step.notifications) {
      if (!isNotificationConfigured(n)) hasIncompleteNotifications = true
      if (isDuplicateEmailNotification(n, step.notifications)) hasDuplicateNotifications = true
    }
  }

  return {
    isValid: hasEndStep && !hasIncompleteNotifications && !hasDuplicateNotifications,
    hasEndStep,
    hasIncompleteNotifications,
    hasDuplicateNotifications,
  }
}
