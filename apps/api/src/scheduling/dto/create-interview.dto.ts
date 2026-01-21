import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { InterviewFormat } from "@prisma/client"
import {
  IsArray,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator"

export class CreateInterviewParticipantDto {
  @ApiProperty({ description: "User ID of the participant" })
  @IsString()
  userId: string

  @ApiPropertyOptional({ description: "Whether attendance is required", default: true })
  @IsOptional()
  isRequired?: boolean
}

export class CreateInterviewDto {
  @ApiProperty({ example: "Technical Interview", description: "Interview title" })
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  title: string

  @ApiPropertyOptional({ description: "Interview description" })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string

  @ApiProperty({ description: "Duration in minutes", example: 60 })
  @IsInt()
  @Min(15)
  @Max(480)
  duration: number

  @ApiProperty({ enum: InterviewFormat, description: "Interview format" })
  @IsEnum(InterviewFormat)
  format: InterviewFormat

  @ApiProperty({ description: "Candidate email" })
  @IsEmail()
  candidateEmail: string

  @ApiProperty({ description: "Candidate name" })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  candidateName: string

  @ApiPropertyOptional({ description: "Journey execution ID if created by a journey" })
  @IsOptional()
  @IsString()
  journeyExecutionId?: string

  @ApiPropertyOptional({
    description: "Pool ID to select interviewer from automatically",
  })
  @IsOptional()
  @IsString()
  poolId?: string

  @ApiPropertyOptional({
    type: [CreateInterviewParticipantDto],
    description: "Manually specified participants",
  })
  @IsOptional()
  @IsArray()
  participants?: CreateInterviewParticipantDto[]

  @ApiPropertyOptional({ description: "Maximum allowed reschedules", default: 2 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(5)
  maxReschedules?: number

  @ApiPropertyOptional({ description: "Interview template ID to apply configuration from" })
  @IsOptional()
  @IsString()
  templateId?: string

  @ApiPropertyOptional({ description: "Buffer minutes between interviews" })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(120)
  bufferMinutes?: number

  @ApiPropertyOptional({ description: "Scheduling window in days" })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(90)
  schedulingWindowDays?: number

  @ApiPropertyOptional({ description: "Reschedule deadline in hours before interview" })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(168)
  rescheduleDeadlineHours?: number

  @ApiPropertyOptional({
    description: "Custom reminders configuration (overrides template)",
    type: "array",
  })
  @IsOptional()
  @IsArray()
  reminders?: { hoursBefore: number }[]
}

export class ScheduleInterviewDto {
  @ApiProperty({ description: "Scheduled date and time (ISO 8601)" })
  @IsDateString()
  scheduledAt: string

  @ApiPropertyOptional({ description: "Timezone (e.g., America/New_York)" })
  @IsOptional()
  @IsString()
  timezone?: string

  @ApiPropertyOptional({ description: "Meeting link (video call URL)" })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  meetingLink?: string
}

export class RescheduleInterviewDto {
  @ApiProperty({ description: "New scheduled date and time (ISO 8601)" })
  @IsDateString()
  scheduledAt: string

  @ApiPropertyOptional({ description: "Reason for rescheduling" })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string
}
