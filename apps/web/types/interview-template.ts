// =============================================================================
// INTERVIEW SCHEDULING TYPES - Core types for scheduling functionality
// =============================================================================

// Interview format/type
export type InterviewFormat = "VIDEO_CALL" | "PHONE" | "IN_PERSON"

// Scheduled interview status (for kanban card states)
export type InterviewStatus =
  | "PENDING_SCHEDULING"
  | "SCHEDULED"
  | "RESCHEDULED"
  | "CANCELLED"
  | "COMPLETED"
  | "NO_SHOW"

// Interviewer pool selection modes
export type PoolSelectionMode = "ROUND_ROBIN" | "LOAD_BALANCED" | "RANDOM" | "MANUAL"

// =============================================================================
// CALENDAR TYPES
// =============================================================================

// Interview event for calendar display
export interface CalendarInterview {
  id: string
  title: string
  startTime: string // ISO datetime
  endTime: string // ISO datetime
  status: InterviewStatus
  interviewer?: {
    id: string
    name: string
    avatarUrl?: string
    colorIndex: number
    title?: string // Job title (e.g., "Staff Engineer")
  }
  applicant?: {
    id?: string
    name: string
    email?: string
    avatarUrl?: string
  }
  format: InterviewFormat
  meetingLink?: string
  description?: string // Interview purpose/notes
  location?: string // Physical location for IN_PERSON

  // Enhanced fields for professional popover
  interviewType?: string // "Technical", "Behavioral", "Culture Fit", etc.
  jobPosition?: string // Position candidate is applying for
  jobPositionId?: string // Link to job posting
  candidateProfileUrl?: string // Link to candidate profile
  feedbackUrl?: string // Link to feedback/scorecard
  rescheduleUrl?: string // Link to reschedule page
}

// =============================================================================
// INTERVIEWER POOL TYPES
// =============================================================================

// User summary for pool members
export interface UserSummaryDto {
  id: string
  name: string | null
  email: string
  image?: string | null
  title?: string | null
}

// Base pool DTO
export interface InterviewerPoolDto {
  id: string
  organizationId: string
  name: string
  description: string | null
  selectionMode: PoolSelectionMode
  createdBy: string
  createdAt: string
  updatedAt: string
}

// Pool with computed stats
export interface InterviewerPoolWithDetailsDto extends InterviewerPoolDto {
  creator?: UserSummaryDto
  memberCount: number
  availableMemberCount: number // Active members (isAvailable = true)
  // Weekly stats: reserved + finished + available = total weekly capacity
  scheduledThisWeek: number // Reserved: booked but not yet done
  finishedThisWeek: number // Finished: completed this week
  openSlotsThisWeek: number // Available: remaining capacity
}

// Pool member DTO
export interface InterviewerPoolMemberDto {
  id: string
  poolId: string
  userId: string
  maxInterviewsPerDay: number
  maxInterviewsPerWeek: number
  isAvailable: boolean
  assignmentCount: number
  lastAssignedAt: string | null
  joinedAt: string
}

// Pool member with user details
export interface InterviewerPoolMemberWithUserDto extends InterviewerPoolMemberDto {
  user: UserSummaryDto
  currentWeekLoad: number // interviews this week
  interviewTypes?: string[]
  skills?: string[]
}

// Pool with full member details
export interface InterviewerPoolWithMembersDto extends InterviewerPoolWithDetailsDto {
  members: InterviewerPoolMemberWithUserDto[]
}

// =============================================================================
// FORM TYPES
// =============================================================================

export interface CreateInterviewerPoolDto {
  name: string
  description?: string
  selectionMode: PoolSelectionMode
}

export interface UpdateInterviewerPoolDto {
  name?: string
  description?: string
  selectionMode?: PoolSelectionMode
}

export interface UpdatePoolMemberDto {
  maxInterviewsPerDay?: number
  maxInterviewsPerWeek?: number
  isAvailable?: boolean
}

export interface InterviewerPoolFormState {
  name: string
  description: string
  selectionMode: PoolSelectionMode
  memberIds: string[]
}

export interface InterviewerPoolFormErrors {
  name?: string
  description?: string
  selectionMode?: string
}

// =============================================================================
// INITIAL STATES
// =============================================================================

export const initialInterviewerPoolFormState: InterviewerPoolFormState = {
  name: "",
  description: "",
  selectionMode: "ROUND_ROBIN",
  memberIds: [],
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getWorkloadPercentage(current: number, max: number): number {
  if (max === 0) return 0
  return Math.min(100, Math.round((current / max) * 100))
}

export function getWorkloadColor(percentage: number): "green" | "yellow" | "red" {
  if (percentage < 50) return "green"
  if (percentage < 80) return "yellow"
  return "red"
}
