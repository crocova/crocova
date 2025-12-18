import { ApiPropertyOptional } from "@nestjs/swagger"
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
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator"

// Update notification DTO
export class UpdateJourneyNotificationDto {
  @ApiPropertyOptional({ description: "Notification ID (if updating existing)" })
  @IsOptional()
  @IsUUID("all", { message: "ID must be a valid UUID" })
  id?: string

  @ApiPropertyOptional({ enum: JourneyNotificationChannel, description: "Notification channel" })
  @IsOptional()
  @IsEnum(JourneyNotificationChannel, { message: "Invalid notification channel" })
  channel?: JourneyNotificationChannel

  @ApiPropertyOptional({
    enum: NotificationTriggerCondition,
    description: "When to trigger notification",
  })
  @IsOptional()
  @IsEnum(NotificationTriggerCondition, { message: "Invalid trigger condition" })
  triggerOn?: NotificationTriggerCondition

  @ApiPropertyOptional({ description: "Whether the notification is enabled" })
  @IsOptional()
  @IsBoolean({ message: "isEnabled must be a boolean" })
  isEnabled?: boolean

  @ApiPropertyOptional({ description: "Channel-specific configuration" })
  @IsOptional()
  @IsObject({ message: "Config must be an object" })
  config?: Record<string, unknown>
}

// Update step DTO
export class UpdateJourneyStepDto {
  @ApiPropertyOptional({ description: "Step ID (if updating existing)" })
  @IsOptional()
  @IsUUID("all", { message: "ID must be a valid UUID" })
  id?: string

  @ApiPropertyOptional({ description: "Step name" })
  @IsOptional()
  @IsString({ message: "Name must be a string" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(100, { message: "Name must be at most 100 characters" })
  name?: string

  @ApiPropertyOptional({ enum: JourneyStepType, description: "Step type" })
  @IsOptional()
  @IsEnum(JourneyStepType, { message: "Invalid step type" })
  type?: JourneyStepType

  @ApiPropertyOptional({ description: "Whether the step is enabled" })
  @IsOptional()
  @IsBoolean({ message: "isEnabled must be a boolean" })
  isEnabled?: boolean

  @ApiPropertyOptional({ description: "Step configuration" })
  @IsOptional()
  @IsObject({ message: "Config must be an object" })
  config?: Record<string, unknown>

  @ApiPropertyOptional({ description: "Timeout in seconds" })
  @IsOptional()
  @IsInt({ message: "Timeout must be an integer" })
  @Min(1, { message: "Timeout must be at least 1 second" })
  timeoutSeconds?: number | null

  @ApiPropertyOptional({ description: "Maximum retry attempts" })
  @IsOptional()
  @IsInt({ message: "Max retries must be an integer" })
  @Min(0, { message: "Max retries must be non-negative" })
  maxRetries?: number

  @ApiPropertyOptional({ description: "Delay between retries in milliseconds" })
  @IsOptional()
  @IsInt({ message: "Retry delay must be an integer" })
  @Min(100, { message: "Retry delay must be at least 100ms" })
  retryDelayMs?: number

  @ApiPropertyOptional({
    type: [UpdateJourneyNotificationDto],
    description: "Step notifications",
  })
  @IsOptional()
  @IsArray({ message: "Notifications must be an array" })
  @ValidateNested({ each: true })
  @Type(() => UpdateJourneyNotificationDto)
  notifications?: UpdateJourneyNotificationDto[]
}

// Update journey DTO
export class UpdateJourneyDto {
  @ApiPropertyOptional({ description: "Journey name" })
  @IsOptional()
  @IsString({ message: "Name must be a string" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(200, { message: "Name must be at most 200 characters" })
  name?: string

  @ApiPropertyOptional({ description: "Journey description" })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MaxLength(2000, { message: "Description must be at most 2000 characters" })
  description?: string | null

  @ApiPropertyOptional({ enum: JourneyTriggerType, description: "Trigger type" })
  @IsOptional()
  @IsEnum(JourneyTriggerType, { message: "Invalid trigger type" })
  triggerType?: JourneyTriggerType

  @ApiPropertyOptional({ description: "Trigger configuration" })
  @IsOptional()
  @IsObject({ message: "Trigger config must be an object" })
  triggerConfig?: Record<string, unknown>

  @ApiPropertyOptional({ type: [String], description: "Job posting IDs to scope trigger" })
  @IsOptional()
  @IsArray({ message: "Job posting IDs must be an array" })
  @IsUUID("all", { each: true, message: "Each job posting ID must be a valid UUID" })
  jobPostingIds?: string[]

  @ApiPropertyOptional({ type: [UpdateJourneyStepDto], description: "Journey steps (full sync)" })
  @IsOptional()
  @IsArray({ message: "Steps must be an array" })
  @ValidateNested({ each: true })
  @Type(() => UpdateJourneyStepDto)
  steps?: UpdateJourneyStepDto[]

  @ApiPropertyOptional({
    type: [UpdateJourneyNotificationDto],
    description: "Trigger-level notifications (full sync)",
  })
  @IsOptional()
  @IsArray({ message: "Trigger notifications must be an array" })
  @ValidateNested({ each: true })
  @Type(() => UpdateJourneyNotificationDto)
  triggerNotifications?: UpdateJourneyNotificationDto[]
}

// Add step to journey DTO
export class AddJourneyStepDto {
  @ApiPropertyOptional({ description: "Step name" })
  @IsString({ message: "Name must be a string" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(100, { message: "Name must be at most 100 characters" })
  name: string

  @ApiPropertyOptional({ enum: JourneyStepType, description: "Step type" })
  @IsEnum(JourneyStepType, { message: "Invalid step type" })
  type: JourneyStepType

  @ApiPropertyOptional({ default: true, description: "Whether the step is enabled" })
  @IsOptional()
  @IsBoolean({ message: "isEnabled must be a boolean" })
  isEnabled?: boolean

  @ApiPropertyOptional({ description: "Step configuration" })
  @IsOptional()
  @IsObject({ message: "Config must be an object" })
  config?: Record<string, unknown>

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
    description: "ID of step to insert after (null for first position)",
    nullable: true,
  })
  @IsOptional()
  @IsUUID("all", { message: "After step ID must be a valid UUID" })
  afterStepId?: string | null

  @ApiPropertyOptional({
    type: [Object],
    description: "Step notifications",
  })
  @IsOptional()
  @IsArray({ message: "Notifications must be an array" })
  @ValidateNested({ each: true })
  @Type(() => Object)
  notifications?: Array<{
    channel: JourneyNotificationChannel
    triggerOn?: NotificationTriggerCondition
    isEnabled?: boolean
    config: Record<string, unknown>
  }>
}

// Reorder steps DTO
export class ReorderJourneyStepsDto {
  @ApiPropertyOptional({
    type: [String],
    description: "Array of step IDs in desired order",
  })
  @IsArray({ message: "Step IDs must be an array" })
  @IsUUID("all", { each: true, message: "Each step ID must be a valid UUID" })
  stepIds: string[]
}
