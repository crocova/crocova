import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import {
  JourneyExecutionStatus,
  JourneyNotificationChannel,
  JourneyStepExecutionStatus,
  JourneyStepType,
  JourneyTriggerType,
  NotificationTriggerCondition,
} from "@prisma/client"
import { IsOptional, IsString, MaxLength } from "class-validator"

/**
 * Base journey execution DTO
 */
export class JourneyExecutionDto {
  @ApiProperty({ description: "Unique identifier" })
  id: string

  @ApiProperty({ description: "Journey ID" })
  journeyId: string

  @ApiProperty({ description: "Application ID being processed" })
  applicationId: string

  @ApiProperty({ description: "Organization ID" })
  organizationId: string

  @ApiProperty({
    description: "Execution status",
    enum: JourneyExecutionStatus,
  })
  status: JourneyExecutionStatus

  @ApiPropertyOptional({ description: "Current step being executed" })
  currentStepId: string | null

  @ApiPropertyOptional({ description: "When execution started" })
  startedAt: Date | null

  @ApiPropertyOptional({ description: "When execution completed" })
  completedAt: Date | null

  @ApiPropertyOptional({ description: "Error message if failed" })
  error: string | null

  @ApiPropertyOptional({ description: "Error code if failed" })
  errorCode: string | null

  @ApiProperty({ description: "Execution context (accumulated step outputs)" })
  context: Record<string, unknown>

  @ApiProperty({ description: "Number of retry attempts" })
  retryCount: number

  @ApiPropertyOptional({ description: "User who triggered the execution" })
  triggeredById: string | null

  @ApiProperty({ description: "Creation timestamp" })
  createdAt: Date

  @ApiProperty({ description: "Last update timestamp" })
  updatedAt: Date
}

/**
 * Step execution summary for inclusion in execution details
 */
export class StepExecutionSummaryDto {
  @ApiProperty({ description: "Step execution ID" })
  id: string

  @ApiProperty({ description: "Step ID" })
  stepId: string

  @ApiProperty({ description: "Step name" })
  stepName: string

  @ApiProperty({ description: "Step type" })
  stepType: string

  @ApiProperty({ description: "Execution status" })
  status: string

  @ApiPropertyOptional({ description: "When step started" })
  startedAt: Date | null

  @ApiPropertyOptional({ description: "When step completed" })
  completedAt: Date | null
}

/**
 * Journey summary for execution details
 */
export class ExecutionJourneySummaryDto {
  @ApiProperty({ description: "Journey ID" })
  id: string

  @ApiProperty({ description: "Journey name" })
  name: string

  @ApiProperty({ description: "Journey status" })
  status: string
}

/**
 * Application summary for execution details
 */
export class ExecutionApplicationSummaryDto {
  @ApiProperty({ description: "Application ID" })
  id: string

  @ApiProperty({ description: "Applicant name" })
  applicantName: string

  @ApiProperty({ description: "Applicant email" })
  applicantEmail: string
}

/**
 * Triggered by user summary
 */
export class ExecutionTriggeredByDto {
  @ApiProperty({ description: "User ID" })
  id: string

  @ApiPropertyOptional({ description: "User name" })
  name: string | null

  @ApiProperty({ description: "User email" })
  email: string
}

/**
 * Full execution details DTO
 */
export class JourneyExecutionWithDetailsDto extends JourneyExecutionDto {
  @ApiPropertyOptional({
    description: "Journey information",
    type: ExecutionJourneySummaryDto,
  })
  journey?: ExecutionJourneySummaryDto

  @ApiPropertyOptional({
    description: "Application information",
    type: ExecutionApplicationSummaryDto,
  })
  application?: ExecutionApplicationSummaryDto

  @ApiPropertyOptional({
    description: "User who triggered the execution",
    type: ExecutionTriggeredByDto,
  })
  triggeredBy?: ExecutionTriggeredByDto

  @ApiPropertyOptional({
    description: "Step executions",
    type: [StepExecutionSummaryDto],
  })
  stepExecutions?: StepExecutionSummaryDto[]
}

// ============================================================================
// KANBAN VIEW DTOs
// ============================================================================

/**
 * Individual criterion score from CV analysis
 */
export class CriterionScoreDto {
  @ApiProperty({ description: "Criterion ID" })
  criterionId: string

  @ApiProperty({ description: "Criterion name" })
  criterionName: string

  @ApiProperty({ description: "Raw score (0-100)" })
  score: number

  @ApiProperty({ description: "AI explanation for this score" })
  explanation: string

  @ApiPropertyOptional({ description: "Keywords found in CV that matched this criterion" })
  matchedKeywords?: string[]

  @ApiProperty({ description: "Whether this is a required criterion (visual indicator)" })
  isRequired: boolean

  @ApiProperty({
    description:
      "Whether the requirement was met (informational - true for non-required, or score >= 50 for required)",
  })
  requirementMet: boolean
}

/**
 * Standardized tags for strengths
 */
export const STRENGTH_TAGS = [
  "SKILL_MATCH",
  "SKILL_EXCEED",
  "EXPERIENCE_DEPTH",
  "EXPERIENCE_BREADTH",
  "LEADERSHIP",
  "CULTURE_FIT",
  "GROWTH_POTENTIAL",
  "DOMAIN_EXPERTISE",
  "ACHIEVEMENT",
  "EDUCATION",
  "CERTIFICATION",
] as const

/**
 * Standardized tags for concerns
 */
export const CONCERN_TAGS = [
  "SKILL_GAP",
  "EXPERIENCE_GAP",
  "EXPERIENCE_MISMATCH",
  "CAREER_TRAJECTORY",
  "TENURE_PATTERN",
  "OVERQUALIFIED",
  "UNDERQUALIFIED",
  "LOCATION_CONCERN",
  "SALARY_EXPECTATION",
  "RECENCY_GAP",
  "MISSING_INFO",
] as const

/**
 * Identified strength from CV analysis
 */
export class IdentifiedStrengthDto {
  @ApiProperty({
    description: "Standardized tags for categorization",
    enum: STRENGTH_TAGS,
    isArray: true,
  })
  tags: (typeof STRENGTH_TAGS)[number][]

  @ApiProperty({ description: "Category (e.g., Technical Skills, Leadership)" })
  category: string

  @ApiProperty({ description: "Description of the strength" })
  description: string

  @ApiPropertyOptional({ description: "Why this matters for the specific job" })
  relevanceToJob?: string
}

/**
 * Identified concern from CV analysis
 */
export class IdentifiedConcernDto {
  @ApiProperty({
    description: "Standardized tags for categorization",
    enum: CONCERN_TAGS,
    isArray: true,
  })
  tags: (typeof CONCERN_TAGS)[number][]

  @ApiProperty({ description: "Category (e.g., Experience Gap, Missing Skills)" })
  category: string

  @ApiProperty({ description: "Description of the concern" })
  description: string

  @ApiProperty({ description: "Severity level", enum: ["low", "medium", "high"] })
  severity: "low" | "medium" | "high"

  @ApiPropertyOptional({ description: "Potential mitigation strategy" })
  mitigation?: string
}

/**
 * Approval decision data for timeline display
 */
export class ApprovalDecisionDto {
  @ApiProperty({ description: "Decision type", enum: ["APPROVED", "REJECTED"] })
  decision: "APPROVED" | "REJECTED"

  @ApiProperty({ description: "When the decision was made" })
  decidedAt: string

  @ApiProperty({ description: "Name of user who made the decision" })
  decidedByName: string

  @ApiPropertyOptional({ description: "Email of user who made the decision" })
  decidedByEmail?: string

  @ApiPropertyOptional({ description: "Notes provided with the decision" })
  notes?: string
}

/**
 * Step output data for kanban cards
 */
export class StepOutputDto {
  @ApiPropertyOptional({ description: "Duration in milliseconds" })
  duration?: number

  @ApiPropertyOptional({ description: "Scheduled date/time for interviews" })
  scheduledAt?: string

  // CV Analysis specific fields
  @ApiPropertyOptional({
    description: "Per-criterion scores with explanations",
    type: [CriterionScoreDto],
  })
  criteriaScores?: CriterionScoreDto[]

  @ApiPropertyOptional({ description: "AI-generated summary" })
  summary?: string

  @ApiPropertyOptional({ description: "Identified strengths", type: [IdentifiedStrengthDto] })
  strengths?: IdentifiedStrengthDto[]

  @ApiPropertyOptional({ description: "Identified concerns", type: [IdentifiedConcernDto] })
  concerns?: IdentifiedConcernDto[]

  @ApiPropertyOptional({ description: "AI prompt used (if transparency enabled)" })
  promptUsed?: string

  @ApiPropertyOptional({ description: "AI model used" })
  modelUsed?: string

  @ApiPropertyOptional({ description: "Analysis timestamp" })
  analyzedAt?: string

  @ApiPropertyOptional({ description: "Processing duration in milliseconds" })
  durationMs?: number

  // Human review field
  @ApiPropertyOptional({ description: "Whether this step requires human review" })
  requiresHumanReview?: boolean

  // Approval decision data
  @ApiPropertyOptional({
    description: "Approval decision data including who approved and notes",
    type: ApprovalDecisionDto,
  })
  approvalDecision?: ApprovalDecisionDto
}

/**
 * Notification summary for step display
 */
export class StepNotificationSummaryDto {
  @ApiProperty({ description: "Notification ID" })
  id: string

  @ApiProperty({ description: "Notification channel", enum: JourneyNotificationChannel })
  channel: JourneyNotificationChannel

  @ApiProperty({ description: "When to trigger", enum: NotificationTriggerCondition })
  triggerOn: NotificationTriggerCondition

  @ApiProperty({ description: "Whether notification is enabled" })
  isEnabled: boolean

  @ApiProperty({ description: "Channel-specific configuration" })
  config: Record<string, unknown>
}

/**
 * Step summary for kanban column headers
 */
export class JourneyStepSummaryDto {
  @ApiProperty({ description: "Step ID" })
  id: string

  @ApiProperty({ description: "Step name" })
  name: string

  @ApiProperty({ description: "Step type", enum: JourneyStepType })
  type: JourneyStepType

  @ApiProperty({ description: "Order index for sorting" })
  orderIndex: string

  @ApiProperty({ description: "Whether step requires manual approval" })
  requiresApproval: boolean

  @ApiProperty({ description: "Whether step is enabled" })
  isEnabled: boolean

  @ApiProperty({ description: "Step notifications", type: [StepNotificationSummaryDto] })
  notifications: StepNotificationSummaryDto[]
}

/**
 * Execution data for kanban card display
 */
export class JourneyExecutionForKanbanDto {
  @ApiProperty({ description: "Execution ID" })
  id: string

  @ApiProperty({ description: "Application ID" })
  applicationId: string

  @ApiProperty({ description: "Applicant name" })
  applicantName: string

  @ApiProperty({ description: "Applicant email" })
  applicantEmail: string

  @ApiPropertyOptional({ description: "Applicant avatar URL" })
  applicantAvatarUrl?: string

  @ApiProperty({ description: "Current step ID" })
  currentStepId: string

  @ApiProperty({ description: "Current step type", enum: JourneyStepType })
  currentStepType: JourneyStepType

  @ApiProperty({ description: "Step execution status", enum: JourneyStepExecutionStatus })
  status: JourneyStepExecutionStatus

  @ApiProperty({ description: "Whether current step requires approval" })
  requiresApproval: boolean

  @ApiPropertyOptional({ description: "Step output data", type: StepOutputDto })
  stepOutput?: StepOutputDto

  @ApiPropertyOptional({ description: "When step execution started" })
  startedAt?: Date

  @ApiProperty({ description: "When execution was created" })
  createdAt: Date

  @ApiPropertyOptional({ description: "Resume S3 key/URL" })
  resumeUrl?: string

  @ApiPropertyOptional({ description: "Original resume file name" })
  resumeFileName?: string

  // Human review field
  @ApiPropertyOptional({ description: "Whether this execution requires human review" })
  requiresHumanReview?: boolean
}

/**
 * Response DTO for kanban view
 */
export class JourneyExecutionsResponseDto {
  @ApiProperty({ description: "Journey ID" })
  journeyId: string

  @ApiProperty({ description: "Journey name" })
  journeyName: string

  @ApiProperty({ description: "Journey trigger type", enum: JourneyTriggerType })
  triggerType: JourneyTriggerType

  @ApiProperty({ description: "Number of job postings linked to trigger" })
  jobPostingsCount: number

  @ApiProperty({ description: "Trigger notifications", type: [StepNotificationSummaryDto] })
  triggerNotifications: StepNotificationSummaryDto[]

  @ApiProperty({ description: "Journey steps for column headers", type: [JourneyStepSummaryDto] })
  steps: JourneyStepSummaryDto[]

  @ApiProperty({
    description: "All executions for this journey",
    type: [JourneyExecutionForKanbanDto],
  })
  executions: JourneyExecutionForKanbanDto[]

  @ApiProperty({ description: "Total count of executions" })
  totalCount: number
}

// ============================================================================
// APPROVAL REQUEST DTOs
// ============================================================================

/**
 * Request DTO for approving an execution
 */
export class ApproveExecutionDto {
  @ApiPropertyOptional({ description: "Optional approval notes" })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string
}

/**
 * Request DTO for rejecting an execution
 */
export class RejectExecutionDto {
  @ApiPropertyOptional({ description: "Optional rejection reason" })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string
}
