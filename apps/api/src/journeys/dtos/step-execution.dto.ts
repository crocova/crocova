import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { JourneyStepExecutionStatus } from "@prisma/client"

/**
 * Base step execution DTO
 */
export class StepExecutionDto {
  @ApiProperty({ description: "Unique identifier" })
  id: string

  @ApiProperty({ description: "Journey execution ID" })
  executionId: string

  @ApiProperty({ description: "Step ID" })
  stepId: string

  @ApiProperty({
    description: "Step execution status",
    enum: JourneyStepExecutionStatus,
  })
  status: JourneyStepExecutionStatus

  @ApiPropertyOptional({ description: "When step execution started" })
  startedAt: Date | null

  @ApiPropertyOptional({ description: "When step execution completed" })
  completedAt: Date | null

  @ApiProperty({ description: "Input data for the step" })
  input: Record<string, unknown>

  @ApiPropertyOptional({ description: "Output data from the step" })
  output: Record<string, unknown> | null

  @ApiPropertyOptional({ description: "Error message if failed" })
  error: string | null

  @ApiPropertyOptional({ description: "Error code if failed" })
  errorCode: string | null

  @ApiProperty({ description: "Number of retry attempts" })
  retryCount: number

  @ApiPropertyOptional({ description: "Last retry timestamp" })
  lastRetryAt: Date | null

  @ApiPropertyOptional({ description: "Execution duration in milliseconds" })
  durationMs: number | null

  @ApiProperty({ description: "Creation timestamp" })
  createdAt: Date

  @ApiProperty({ description: "Last update timestamp" })
  updatedAt: Date
}

/**
 * Step information included in step execution details
 */
export class StepInfoDto {
  @ApiProperty({ description: "Step ID" })
  id: string

  @ApiProperty({ description: "Step name" })
  name: string

  @ApiProperty({ description: "Step type" })
  type: string

  @ApiProperty({ description: "Step configuration" })
  config: Record<string, unknown>

  @ApiProperty({ description: "Step order index" })
  orderIndex: string
}

/**
 * Step execution with step details
 */
export class StepExecutionWithDetailsDto extends StepExecutionDto {
  @ApiPropertyOptional({
    description: "Step information",
    type: StepInfoDto,
  })
  step?: StepInfoDto
}

/**
 * Response DTO for step execution list
 */
export class StepExecutionListResponseDto {
  @ApiProperty({
    description: "List of step executions",
    type: [StepExecutionWithDetailsDto],
  })
  data: StepExecutionWithDetailsDto[]

  @ApiProperty({ description: "Total count" })
  total: number
}

/**
 * Status counts for step executions
 */
export class StepExecutionStatusCountsDto {
  @ApiProperty({ description: "Count of pending steps" })
  PENDING: number

  @ApiProperty({ description: "Count of running steps" })
  RUNNING: number

  @ApiProperty({ description: "Count of waiting steps" })
  WAITING: number

  @ApiProperty({ description: "Count of completed steps" })
  COMPLETED: number

  @ApiProperty({ description: "Count of failed steps" })
  FAILED: number

  @ApiProperty({ description: "Count of skipped steps" })
  SKIPPED: number

  @ApiProperty({ description: "Count of cancelled steps" })
  CANCELLED: number

  @ApiProperty({ description: "Count of timed out steps" })
  TIMED_OUT: number
}
