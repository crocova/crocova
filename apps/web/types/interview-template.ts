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
// SCHEDULED INTERVIEW TYPES (from API)
// =============================================================================

// Participant status
export type ParticipantStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "TENTATIVE"

// Interview participant DTO
export interface InterviewParticipantWithUserDto {
  id: string
  interviewId: string
  userId: string
  isRequired: boolean
  status: ParticipantStatus
  declineReason: string | null
  calendarEventId: string | null
  user: UserSummaryDto
}

// Scheduled interview DTO from API
export interface ScheduledInterviewDto {
  id: string
  organizationId: string
  journeyExecutionId: string | null
  title: string
  description: string | null
  duration: number
  format: InterviewFormat
  status: InterviewStatus
  scheduledAt: string | null
  timezone: string | null
  meetingLink: string | null
  bookingToken: string
  candidateEmail: string
  candidateName: string
  bookingLinkSentAt: string | null
  confirmedAt: string | null
  completedAt: string | null
  rescheduleCount: number
  maxReschedules: number
  createdAt: string
  updatedAt: string
}

// Scheduled interview with participants
export interface ScheduledInterviewWithParticipantsDto extends ScheduledInterviewDto {
  organizationName?: string | null
  organizationLogo?: string | null
  participants: InterviewParticipantWithUserDto[]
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
  timezone?: string | null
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
  defaultMaxPerDay: number
  defaultMaxPerWeek: number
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
  defaultMaxPerDay: 4,
  defaultMaxPerWeek: 15,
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

// =============================================================================
// AVAILABILITY TYPES
// =============================================================================

// Availability window for a pool member
export interface InterviewerAvailabilityDto {
  id: string
  memberId: string
  dayOfWeek: number // 0-6 (Sunday-Saturday)
  startTime: string // "HH:mm" format
  endTime: string // "HH:mm" format
  timezone: string
  isRecurring: boolean
  effectiveFrom: string | null
  effectiveTo: string | null
  createdAt: string
  updatedAt: string
}

// Blocked time for a pool member
export interface InterviewerBlockedTimeDto {
  id: string
  memberId: string
  startTime: string // ISO datetime
  endTime: string // ISO datetime
  reason: string | null
  createdAt: string
}

// Available slot for scheduling
export interface AvailableSlotDto {
  startTime: string // ISO datetime
  endTime: string // ISO datetime
  memberId: string
  interviewerId: string
  interviewerName: string
  interviewerEmail?: string
}

// Member availability with all windows and blocked times
export interface MemberAvailabilityDto {
  memberId: string
  availabilities: InterviewerAvailabilityDto[]
  blockedTimes: InterviewerBlockedTimeDto[]
}

// =============================================================================
// AVAILABILITY FORM TYPES
// =============================================================================

// Single availability window for form
export interface AvailabilityWindowInput {
  dayOfWeek: number
  startTime: string
  endTime: string
}

// Create/update availability request
export interface CreateAvailabilityDto {
  timezone: string
  windows: AvailabilityWindowInput[]
  isRecurring?: boolean
  effectiveFrom?: string
  effectiveTo?: string
}

// Create blocked time request
export interface CreateBlockedTimeDto {
  startTime: string // ISO datetime
  endTime: string // ISO datetime
  reason?: string
}

// Query params for available slots
export interface GetAvailableSlotsQuery {
  poolId: string
  startDate: string // ISO date
  endDate: string // ISO date
  duration: number // minutes
  timezone?: string
}

// Query params for booking slots (public)
export interface GetBookingSlotsQuery {
  startDate: string // ISO date
  endDate?: string // ISO date
  timezone?: string
}

// =============================================================================
// PARTICIPANT RESPONSE TYPES
// =============================================================================

// Request to respond to an interview invitation
export interface RespondToInterviewDto {
  status: "ACCEPTED" | "DECLINED" | "TENTATIVE"
  declineReason?: string
}

// Interview details for the response page
export interface InterviewForResponseDto {
  id: string
  title: string
  description: string | null
  duration: number
  format: InterviewFormat
  status: InterviewStatus
  scheduledAt: string | null
  timezone: string | null
  meetingLink: string | null
  candidateName: string
  otherParticipants: Array<{
    name: string
    status: ParticipantStatus
  }>
  currentParticipant: {
    userId: string
    name: string
    email: string
    status: ParticipantStatus
    isRequired: boolean
    declineReason: string | null
  }
}

// Result of responding to an interview
export interface ParticipantResponseResultDto {
  success: boolean
  interview: {
    id: string
    title: string
    scheduledAt: string | null
    duration: number
  }
  participant: {
    status: ParticipantStatus
    isRequired: boolean
  }
}
