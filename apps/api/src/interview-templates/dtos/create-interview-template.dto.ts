import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { InterviewFormat } from "@prisma/client"
import { Type } from "class-transformer"
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from "class-validator"

// Interviewer slot assignment for create/update
export class InterviewerSlotAssignmentInput {
  @ApiProperty({ enum: ["POOL", "SPECIFIC"], description: "Assignment type" })
  @IsEnum(["POOL", "SPECIFIC"], { message: "Type must be POOL or SPECIFIC" })
  type: "POOL" | "SPECIFIC"

  @ApiPropertyOptional({ description: "Pool ID when type is POOL" })
  @ValidateIf((o) => o.type === "POOL")
  @IsNotEmpty({ message: "Pool ID is required when type is POOL" })
  @IsUUID("all", { message: "Pool ID must be a valid UUID" })
  poolId?: string

  @ApiPropertyOptional({ description: "User ID when type is SPECIFIC" })
  @ValidateIf((o) => o.type === "SPECIFIC")
  @IsNotEmpty({ message: "Interviewer ID is required when type is SPECIFIC" })
  @IsUUID("all", { message: "Interviewer ID must be a valid UUID" })
  interviewerId?: string
}

// Reminder configuration input
export class ReminderConfigInput {
  @ApiProperty({ description: "Hours before interview to send reminder", example: 24 })
  @IsNumber({}, { message: "Hours before must be a number" })
  @Min(0.25, { message: "Hours before must be at least 0.25 (15 minutes)" })
  @Max(168, { message: "Hours before must be at most 168 (7 days)" })
  hoursBefore: number
}

export class CreateInterviewTemplateDto {
  @ApiProperty({ example: "Technical Interview", description: "Template name" })
  @IsString({ message: "Name must be a string" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(100, { message: "Name must be at most 100 characters" })
  name: string

  @ApiPropertyOptional({ description: "Template description" })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MaxLength(1000, { message: "Description must be at most 1000 characters" })
  description?: string

  @ApiPropertyOptional({ description: "Department ID" })
  @IsOptional()
  @IsUUID("all", { message: "Department ID must be a valid UUID" })
  departmentId?: string

  @ApiProperty({ example: 45, description: "Interview duration in minutes (15-120)" })
  @IsInt({ message: "Duration must be an integer" })
  @Min(15, { message: "Duration must be at least 15 minutes" })
  @Max(120, { message: "Duration must be at most 120 minutes" })
  duration: number

  @ApiProperty({ enum: InterviewFormat, description: "Interview format" })
  @IsEnum(InterviewFormat, { message: "Format must be VIDEO_CALL, PHONE, or IN_PERSON" })
  format: InterviewFormat

  @ApiProperty({ example: 1, description: "Number of interviewers (1-5)" })
  @IsInt({ message: "Interviewer count must be an integer" })
  @Min(1, { message: "Interviewer count must be at least 1" })
  @Max(5, { message: "Interviewer count must be at most 5" })
  interviewerCount: number

  @ApiProperty({
    type: [InterviewerSlotAssignmentInput],
    description: "Interviewer slot assignments",
  })
  @IsArray({ message: "Interviewer slots must be an array" })
  @ArrayMinSize(1, { message: "At least one interviewer slot is required" })
  @ArrayMaxSize(5, { message: "At most 5 interviewer slots are allowed" })
  @ValidateNested({ each: true })
  @Type(() => InterviewerSlotAssignmentInput)
  interviewerSlots: InterviewerSlotAssignmentInput[]

  @ApiProperty({ example: true, description: "Enable self-scheduling for candidates" })
  @IsBoolean({ message: "Enable self-scheduling must be a boolean" })
  enableSelfScheduling: boolean

  @ApiProperty({ example: 14, description: "Scheduling window in days" })
  @IsInt({ message: "Scheduling window days must be an integer" })
  @Min(1, { message: "Scheduling window must be at least 1 day" })
  @Max(60, { message: "Scheduling window must be at most 60 days" })
  schedulingWindowDays: number

  @ApiProperty({ example: 15, description: "Buffer minutes between interviews" })
  @IsInt({ message: "Buffer minutes must be an integer" })
  @Min(0, { message: "Buffer minutes must be at least 0" })
  @Max(120, { message: "Buffer minutes must be at most 120" })
  bufferMinutes: number

  @ApiProperty({ example: true, description: "Allow rescheduling" })
  @IsBoolean({ message: "Allow reschedule must be a boolean" })
  allowReschedule: boolean

  @ApiProperty({ example: 2, description: "Maximum number of reschedules allowed" })
  @IsInt({ message: "Max reschedules must be an integer" })
  @Min(0, { message: "Max reschedules must be at least 0" })
  @Max(10, { message: "Max reschedules must be at most 10" })
  maxReschedules: number

  @ApiProperty({ example: 24, description: "Reschedule deadline in hours before interview" })
  @IsInt({ message: "Reschedule deadline hours must be an integer" })
  @Min(1, { message: "Reschedule deadline must be at least 1 hour" })
  @Max(168, { message: "Reschedule deadline must be at most 168 hours" })
  rescheduleDeadlineHours: number

  @ApiProperty({ type: [ReminderConfigInput], description: "Reminder configurations" })
  @IsArray({ message: "Reminders must be an array" })
  @ArrayMaxSize(5, { message: "At most 5 reminders are allowed" })
  @ValidateNested({ each: true })
  @Type(() => ReminderConfigInput)
  reminders: ReminderConfigInput[]

  @ApiPropertyOptional({ description: "Meeting description for calendar invite" })
  @IsOptional()
  @IsString({ message: "Meeting description must be a string" })
  @MaxLength(2000, { message: "Meeting description must be at most 2000 characters" })
  meetingDescription?: string

  @ApiPropertyOptional({ description: "Email template ID for booking notification" })
  @IsOptional()
  @IsUUID("all", { message: "Email template ID must be a valid UUID" })
  emailTemplateId?: string

  @ApiPropertyOptional({ description: "Email sender account ID" })
  @IsOptional()
  @IsUUID("all", { message: "Email sender account ID must be a valid UUID" })
  emailSenderAccountId?: string
}
