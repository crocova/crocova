import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { JourneyExecutionStatus } from "@prisma/client"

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
 * Summary DTO for list views
 */
export class JourneyExecutionSummaryDto {
  @ApiProperty({ description: "Unique identifier" })
  id: string

  @ApiProperty({ description: "Journey ID" })
  journeyId: string

  @ApiProperty({ description: "Application ID" })
  applicationId: string

  @ApiProperty({
    description: "Execution status",
    enum: JourneyExecutionStatus,
  })
  status: JourneyExecutionStatus

  @ApiProperty({ description: "Journey version" })
  journeyVersion: number

  @ApiPropertyOptional({ description: "When execution started" })
  startedAt: Date | null

  @ApiPropertyOptional({ description: "When execution completed" })
  completedAt: Date | null

  @ApiPropertyOptional({ description: "Error message if failed" })
  error: string | null

  @ApiPropertyOptional({ description: "Error code if failed" })
  errorCode: string | null

  @ApiProperty({ description: "Creation timestamp" })
  createdAt: Date

  @ApiPropertyOptional({ description: "Journey name" })
  journeyName?: string

  @ApiPropertyOptional({ description: "Applicant full name" })
  applicantName?: string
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

/**
 * Response DTO for paginated execution list
 */
export class JourneyExecutionListResponseDto {
  @ApiProperty({
    description: "List of executions",
    type: [JourneyExecutionSummaryDto],
  })
  data: JourneyExecutionSummaryDto[]

  @ApiProperty({ description: "Total count" })
  total: number
}
