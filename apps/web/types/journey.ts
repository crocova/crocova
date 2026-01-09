// =============================================================================
// JOURNEY TYPES - Frontend Form State and UI Types
// =============================================================================

import type { InterviewFormat } from "./interview-template"

// Journey status enum (mirroring backend)
export type JourneyStatus = "DRAFT" | "ACTIVE" | "PAUSED" | "ARCHIVED"

// Trigger types
export type JourneyTriggerType = "APPLICATION_RECEIVED" | "APPLICATION_STATUS_CHANGED" | "MANUAL"

// Step types (AI-powered screening flow)
export type JourneyStepType =
  | "APPLICATION_RECEIVED" // Internal: trigger step (step 0) - not user-creatable
  | "ANALYZE_CV"
  | "AI_SCREEN_CALL"
  | "AI_SCREEN_VIDEO"
  | "HIRING_MANAGER_SCREEN"
  | "SCHEDULE_INTERVIEW" // 1:1 or panel interview with self-scheduling (1-5 interviewers)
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
  jobPostingId?: string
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

/**
 * Individual criterion configuration
 */
export interface CriterionConfig {
  /** Unique identifier for the criterion */
  id: string
  /** Display name (e.g., "Technical Skills") */
  name: string
  /** Optional description/tooltip for what to evaluate */
  description?: string
  /** Optional keywords to look for in the CV */
  keywords?: string[]
  /** If true, failing this criterion (score < 50) fails the candidate regardless of total */
  isRequired: boolean
}

/**
 * CV Analysis Template definition
 */
export interface CVAnalysisTemplate {
  /** Unique template ID */
  id: string
  /** Display name */
  name: string
  /** Description of when to use this template */
  description: string
  /** Category for grouping */
  category: "technical" | "creative" | "executive" | "entry_level" | "sales" | "custom"
  /** Icon identifier */
  icon: string
  /** Pre-configured criteria */
  criteria: CriterionConfig[]
  /** Whether this is a system template */
  isSystemTemplate: boolean
}

export interface AnalyzeCVConfig {
  /** Criteria to evaluate */
  criteria?: CriterionConfig[]
  /** ID of a preset template being used */
  templateId?: string
  /** Whether to include the AI prompt in results for transparency */
  showPromptInResults?: boolean
}

/**
 * Individual criterion score from analysis
 */
export interface CriterionScore {
  criterionId: string
  criterionName: string
  score: number
  explanation: string
  matchedKeywords?: string[]
  /** Whether this is a required criterion (visual indicator) */
  isRequired: boolean
  /** Whether the requirement was met (informational - true for non-required, or score >= 50 for required) */
  requirementMet: boolean
}

/**
 * Standardized tags for strengths
 */
export type StrengthTag =
  | "SKILL_MATCH"
  | "SKILL_EXCEED"
  | "EXPERIENCE_DEPTH"
  | "EXPERIENCE_BREADTH"
  | "LEADERSHIP"
  | "CULTURE_FIT"
  | "GROWTH_POTENTIAL"
  | "DOMAIN_EXPERTISE"
  | "ACHIEVEMENT"
  | "EDUCATION"
  | "CERTIFICATION"

/**
 * Standardized tags for concerns
 */
export type ConcernTag =
  | "SKILL_GAP"
  | "EXPERIENCE_GAP"
  | "EXPERIENCE_MISMATCH"
  | "CAREER_TRAJECTORY"
  | "TENURE_PATTERN"
  | "OVERQUALIFIED"
  | "UNDERQUALIFIED"
  | "LOCATION_CONCERN"
  | "SALARY_EXPECTATION"
  | "RECENCY_GAP"
  | "MISSING_INFO"

/**
 * Structured strength identified in CV
 */
export interface IdentifiedStrength {
  tags: StrengthTag[]
  category: string
  description: string
  relevanceToJob?: string
}

/**
 * Structured concern identified in CV
 */
export interface IdentifiedConcern {
  tags: ConcernTag[]
  category: string
  description: string
  severity: "low" | "medium" | "high"
  mitigation?: string
}

/**
 * Enhanced output from CV analysis
 */
export interface AnalyzeCVOutput {
  criteriaScores: CriterionScore[]
  summary: string
  strengths: IdentifiedStrength[]
  concerns: IdentifiedConcern[]
  promptUsed?: string
  modelUsed: string
  analyzedAt: string
  durationMs?: number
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

/**
 * Per-slot interviewer assignment
 * Each interviewer slot can independently be assigned from a pool or a specific person
 */
export interface InterviewerSlotAssignment {
  /** Assignment type: auto-assign from pool or specific person */
  type: "POOL" | "SPECIFIC"
  /** Pool ID when type is POOL */
  poolId?: string
  /** User ID when type is SPECIFIC */
  interviewerId?: string
}

export interface ScheduleInterviewConfig {
  // Interview identification
  interviewName?: string // Name of the interview (e.g., "Technical Screen Round 1")
  departmentId?: string // Optional department for the interview

  // Interview details
  duration: number // Interview duration in minutes (15, 30, 45, 60, 90, 120)
  format: InterviewFormat // VIDEO_CALL | PHONE | IN_PERSON

  // Number of interviewers (1 = 1:1, 2-5 = panel)
  interviewerCount: number // 1-5, default 1

  // Per-slot interviewer assignments (one per interviewerCount)
  interviewerSlots: InterviewerSlotAssignment[]

  // Scheduling settings
  enableSelfScheduling: boolean // Allow candidate to pick time
  schedulingWindowDays: number // Days into future for scheduling
  bufferMinutes: number // Buffer between interviews
  allowReschedule: boolean
  maxReschedules: number
  rescheduleDeadlineHours: number // Hours before interview reschedule is allowed
  reminders: { hoursBefore: number }[] // Reminder times

  // Calendar & Notification
  meetingDescription?: string // Description for Google Calendar invite
  emailTemplateId?: string // Selected email template for scheduling notification
}

// No configuration needed - marks the end of the journey
export type EndStepConfig = Record<string, never>

export type StepConfig =
  | AnalyzeCVConfig
  | AIScreenCallConfig
  | AIScreenVideoConfig
  | HiringManagerScreenConfig
  | ScheduleInterviewConfig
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
  requiresApproval: boolean
  notifications: JourneyNotificationFormState[]
  /** Optional display name override. When set, this is shown instead of the default step type label. */
  overrideName?: string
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
  APPLICATION_RECEIVED: {
    type: "APPLICATION_RECEIVED",
    label: "Application Received",
    description: "Trigger step - fires when a new application is submitted",
    icon: "zap",
    color: "#8B5CF6",
    colorClass: "bg-purple-100 text-purple-700",
  },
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
  SCHEDULE_INTERVIEW: {
    type: "SCHEDULE_INTERVIEW",
    label: "Schedule Interview",
    description: "1:1 or panel interview with self-scheduling",
    icon: "calendar",
    color: "#0EA5E9",
    colorClass: "bg-sky-100 text-sky-700",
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
  triggerConfig: { allJobPostings: false, jobPostingId: undefined },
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
      requiresApproval: false,
      notifications: [],
    },
  ],
}

export const createDefaultStepConfig = (type: JourneyStepType): StepConfig => {
  switch (type) {
    case "APPLICATION_RECEIVED":
      // Trigger step has no config - it's auto-created
      return {} as StepConfig
    case "ANALYZE_CV":
      return {
        criteria: [],
        showPromptInResults: true,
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
    case "SCHEDULE_INTERVIEW":
      return {
        duration: 45,
        format: "VIDEO_CALL",
        interviewerCount: 1, // 1 = 1:1, 2-5 = panel
        interviewerSlots: [{ type: "POOL" }], // One slot per interviewer
        enableSelfScheduling: true,
        schedulingWindowDays: 14,
        bufferMinutes: 15,
        allowReschedule: true,
        maxReschedules: 2,
        rescheduleDeadlineHours: 24,
        reminders: [{ hoursBefore: 24 }, { hoursBefore: 2 }],
      } as ScheduleInterviewConfig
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
  requiresApproval: false,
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
 * Check if a Schedule Interview step is fully configured.
 * Requires: all interviewer slots have a selection + email template selected.
 */
export function isScheduleInterviewConfigured(config: ScheduleInterviewConfig): boolean {
  // Check all interviewer slots have a selection
  const slotsConfigured = (config.interviewerSlots || []).every((slot) =>
    slot.type === "POOL" ? !!slot.poolId : !!slot.interviewerId
  )

  // Check email template is selected
  const hasEmailTemplate = !!config.emailTemplateId

  return slotsConfigured && hasEmailTemplate
}

/**
 * Validation result for journey activation readiness.
 */
export interface JourneyValidationResult {
  isValid: boolean
  hasEndStep: boolean
  hasIncompleteNotifications: boolean
  hasDuplicateNotifications: boolean
  hasIncompleteStepConfig: boolean
}

/**
 * Validate a list of notifications for incomplete and duplicate issues.
 * Returns flags indicating if any issues were found.
 */
function validateNotificationList(notifications: JourneyNotificationFormState[]): {
  incomplete: boolean
  duplicate: boolean
} {
  const incomplete = notifications.some((n) => !isNotificationConfigured(n))
  const duplicate = notifications.some((n) => isDuplicateEmailNotification(n, notifications))
  return { incomplete, duplicate }
}

/**
 * Check if a step's configuration is complete based on its type.
 * Returns true if the config is complete, false otherwise.
 */
function isStepConfigComplete(step: JourneyStepFormState): boolean {
  if (step.type === "ANALYZE_CV") {
    const config = step.config as AnalyzeCVConfig
    return Boolean(config.criteria && config.criteria.length > 0)
  }
  if (step.type === "SCHEDULE_INTERVIEW") {
    const config = step.config as ScheduleInterviewConfig
    return isScheduleInterviewConfigured(config)
  }
  return true
}

/**
 * Validate if a journey is ready to be activated.
 * Checks for: END step, incomplete notifications, duplicate notifications, incomplete step configs.
 */
export function validateJourneyForActivation(formState: JourneyFormState): JourneyValidationResult {
  const hasEndStep = formState.steps.some((s) => s.type === "END")

  // Check trigger notifications
  const triggerResult = validateNotificationList(formState.triggerNotifications)
  let hasIncompleteNotifications = triggerResult.incomplete
  let hasDuplicateNotifications = triggerResult.duplicate
  let hasIncompleteStepConfig = false

  // Check step notifications and step configurations
  for (const step of formState.steps) {
    const stepResult = validateNotificationList(step.notifications)
    if (stepResult.incomplete) hasIncompleteNotifications = true
    if (stepResult.duplicate) hasDuplicateNotifications = true
    if (!isStepConfigComplete(step)) hasIncompleteStepConfig = true
  }

  return {
    isValid:
      hasEndStep &&
      !hasIncompleteNotifications &&
      !hasDuplicateNotifications &&
      !hasIncompleteStepConfig,
    hasEndStep,
    hasIncompleteNotifications,
    hasDuplicateNotifications,
    hasIncompleteStepConfig,
  }
}

/**
 * Extracts jobPostingIds array for API from form state.
 * Converts single jobPostingId to array format expected by backend.
 */
export function getJobPostingIdsForApi(formState: JourneyFormState): string[] | undefined {
  if (formState.triggerType !== "APPLICATION_RECEIVED") return undefined
  const config = formState.triggerConfig as TriggerConfigApplicationReceived
  return config.jobPostingId ? [config.jobPostingId] : undefined
}

// =============================================================================
// KANBAN EXECUTION TYPES
// =============================================================================

// Step execution status (from backend)
export type ExecutionStatus =
  | "PENDING"
  | "RUNNING"
  | "WAITING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED"
  | "TIMED_OUT"

// Type of approval decision (pre-execution vs post-execution)
export type ApprovalType = "MANUAL_EXECUTION" | "HUMAN_REVIEW"

// Approval decision data for timeline display
export interface ApprovalDecision {
  decision: "APPROVED" | "REJECTED"
  approvalType: ApprovalType
  decidedAt: string
  decidedByName: string
  decidedByEmail?: string
  notes?: string
}

// Step output data for kanban cards (includes full CV analysis data)
export interface StepOutput {
  // Base fields
  duration?: number
  scheduledAt?: string
  // CV Analysis specific fields
  criteriaScores?: CriterionScore[]
  summary?: string
  strengths?: IdentifiedStrength[]
  concerns?: IdentifiedConcern[]
  promptUsed?: string
  modelUsed?: string
  analyzedAt?: string
  durationMs?: number
  // Human review field
  requiresHumanReview?: boolean
  // Approval decision data
  approvalDecision?: ApprovalDecision
}

// Notification summary for step display
export interface StepNotificationSummary {
  id: string
  channel: JourneyNotificationChannel
  triggerOn: string
  isEnabled: boolean
  config: Record<string, unknown>
}

// Step summary for kanban column headers
export interface JourneyStepSummary {
  id: string
  name: string
  type: JourneyStepType
  orderIndex: string
  requiresApproval: boolean
  isEnabled: boolean
  notifications: StepNotificationSummary[]
}

// Interview status for scheduled interviews
export type ScheduledInterviewStatus =
  | "PENDING_SCHEDULING"
  | "SCHEDULED"
  | "RESCHEDULED"
  | "CANCELLED"
  | "COMPLETED"
  | "NO_SHOW"

// Scheduled interview data for kanban cards
export interface ScheduledInterviewData {
  id: string
  status: ScheduledInterviewStatus
  scheduledAt?: string
  timezone?: string
  interviewerName?: string
  interviewerEmail?: string
  interviewerAvatarUrl?: string
  meetingLink?: string
  duration?: number
  bookingLinkSentAt?: string
  rescheduleCount?: number
  maxReschedules?: number
}

// Execution data for kanban card display
export interface JourneyExecutionForKanban {
  id: string
  applicationId: string
  applicantName: string
  applicantEmail: string
  applicantAvatarUrl?: string
  currentStepId: string
  currentStepType: JourneyStepType
  status: ExecutionStatus
  requiresApproval: boolean
  stepOutput?: StepOutput
  startedAt?: string
  createdAt: string
  resumeUrl?: string
  resumeFileName?: string
  // Human review field
  requiresHumanReview?: boolean
  // Scheduled interview data (for SCHEDULE_INTERVIEW and PANEL_INTERVIEW steps)
  scheduledInterview?: ScheduledInterviewData
}

// Response from GET /executions endpoint
export interface JourneyExecutionsResponse {
  journeyId: string
  journeyName: string
  triggerType: JourneyTriggerType
  jobPostingsCount: number
  triggerNotifications: StepNotificationSummary[]
  steps: JourneyStepSummary[]
  executions: JourneyExecutionForKanban[]
  totalCount: number
}

// Request DTOs for approve/reject
export interface ApproveExecutionRequest {
  notes?: string
}

export interface RejectExecutionRequest {
  notes?: string
}
