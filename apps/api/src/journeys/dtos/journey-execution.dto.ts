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

  @ApiProperty({ description: "Journey version at execution start" })
  journeyVersion: number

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
 * Step output data for kanban cards
 */
export class StepOutputDto {
  @ApiPropertyOptional({ description: "Score from AI analysis (0-100)" })
  score?: number

  @ApiPropertyOptional({ description: "Duration in milliseconds" })
  duration?: number

  @ApiPropertyOptional({ description: "Scheduled date/time for interviews" })
  scheduledAt?: string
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
