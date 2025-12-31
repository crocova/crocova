import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import {
  JourneyNotificationChannel,
  JourneyStepType,
  JourneyTriggerType,
  NotificationTriggerCondition,
} from "@prisma/client"
import { Type } from "class-transformer"
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator"

// Create notification DTO (used for both step and trigger notifications)
export class CreateJourneyNotificationDto {
  @ApiProperty({ enum: JourneyNotificationChannel, description: "Notification channel" })
  @IsEnum(JourneyNotificationChannel, { message: "Invalid notification channel" })
  channel: JourneyNotificationChannel

  @ApiPropertyOptional({
    enum: NotificationTriggerCondition,
    default: NotificationTriggerCondition.ALWAYS,
    description: "When to trigger notification",
  })
  @IsOptional()
  @IsEnum(NotificationTriggerCondition, { message: "Invalid trigger condition" })
  triggerOn?: NotificationTriggerCondition

  @ApiPropertyOptional({ default: true, description: "Whether the notification is enabled" })
  @IsOptional()
  @IsBoolean({ message: "isEnabled must be a boolean" })
  isEnabled?: boolean

  @ApiProperty({
    description: "Channel-specific configuration",
    example: { recipient: "applicant", templateId: "uuid" },
  })
  @IsObject({ message: "Config must be an object" })
  config: Record<string, unknown>
}

// Create step DTO
export class CreateJourneyStepDto {
  @ApiProperty({ example: "Resume Analysis", description: "Step name" })
  @IsString({ message: "Name must be a string" })
  @IsNotEmpty({ message: "Name is required" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(100, { message: "Name must be at most 100 characters" })
  name: string

  @ApiProperty({ enum: JourneyStepType, description: "Step type" })
  @IsEnum(JourneyStepType, { message: "Invalid step type" })
  type: JourneyStepType

  @ApiPropertyOptional({ default: true, description: "Whether the step is enabled" })
  @IsOptional()
  @IsBoolean({ message: "isEnabled must be a boolean" })
  isEnabled?: boolean

  @ApiProperty({
    description: "Step configuration (polymorphic based on type)",
    example: {
      criteria: [{ id: "skills", name: "Skills", isRequired: false }],
      showPromptInResults: false,
    },
  })
  @IsObject({ message: "Config must be an object" })
  config: Record<string, unknown>

  @ApiPropertyOptional({ description: "Timeout in seconds" })
  @IsOptional()
  @IsInt({ message: "Timeout must be an integer" })
  @Min(1, { message: "Timeout must be at least 1 second" })
  timeoutSeconds?: number

  @ApiPropertyOptional({ default: 0, description: "Maximum retry attempts" })
  @IsOptional()
  @IsInt({ message: "Max retries must be an integer" })
  @Min(0, { message: "Max retries must be non-negative" })
  maxRetries?: number

  @ApiPropertyOptional({ default: 1000, description: "Delay between retries in milliseconds" })
  @IsOptional()
  @IsInt({ message: "Retry delay must be an integer" })
  @Min(100, { message: "Retry delay must be at least 100ms" })
  retryDelayMs?: number

  @ApiPropertyOptional({
    type: [CreateJourneyNotificationDto],
    description: "Step notifications",
  })
  @IsOptional()
  @IsArray({ message: "Notifications must be an array" })
  @ValidateNested({ each: true })
  @Type(() => CreateJourneyNotificationDto)
  notifications?: CreateJourneyNotificationDto[]
}

// Create journey DTO
export class CreateJourneyDto {
  @ApiProperty({ example: "New Hire Screening", description: "Journey name" })
  @IsString({ message: "Name must be a string" })
  @IsNotEmpty({ message: "Name is required" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(200, { message: "Name must be at most 200 characters" })
  name: string

  @ApiPropertyOptional({ description: "Journey description" })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MaxLength(2000, { message: "Description must be at most 2000 characters" })
  description?: string

  @ApiProperty({ enum: JourneyTriggerType, description: "Trigger type" })
  @IsEnum(JourneyTriggerType, { message: "Invalid trigger type" })
  triggerType: JourneyTriggerType

  @ApiPropertyOptional({
    description: "Trigger configuration (polymorphic based on triggerType)",
    example: { allJobPostings: false },
  })
  @IsOptional()
  @IsObject({ message: "Trigger config must be an object" })
  triggerConfig?: Record<string, unknown>

  @ApiPropertyOptional({
    type: [String],
    description: "Job posting IDs to scope trigger (for APPLICATION_RECEIVED)",
  })
  @IsOptional()
  @IsArray({ message: "Job posting IDs must be an array" })
  @IsUUID("all", { each: true, message: "Each job posting ID must be a valid UUID" })
  jobPostingIds?: string[]

  @ApiPropertyOptional({ type: [CreateJourneyStepDto], description: "Journey steps" })
  @IsOptional()
  @IsArray({ message: "Steps must be an array" })
  @ValidateNested({ each: true })
  @Type(() => CreateJourneyStepDto)
  steps?: CreateJourneyStepDto[]

  @ApiPropertyOptional({
    type: [CreateJourneyNotificationDto],
    description: "Trigger-level notifications",
  })
  @IsOptional()
  @IsArray({ message: "Trigger notifications must be an array" })
  @ValidateNested({ each: true })
  @Type(() => CreateJourneyNotificationDto)
  triggerNotifications?: CreateJourneyNotificationDto[]
}
