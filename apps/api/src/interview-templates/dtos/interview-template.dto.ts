import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { InterviewFormat } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

// Interviewer slot assignment
export class InterviewerSlotAssignmentDto {
  @ApiProperty({ enum: ["POOL", "SPECIFIC"], description: "Assignment type" })
  @Expose()
  type: "POOL" | "SPECIFIC"

  @ApiPropertyOptional({ description: "Pool ID when type is POOL" })
  @Expose()
  poolId?: string

  @ApiPropertyOptional({ description: "User ID when type is SPECIFIC" })
  @Expose()
  interviewerId?: string
}

// Reminder configuration
export class ReminderConfigDto {
  @ApiProperty({ description: "Hours before interview to send reminder" })
  @Expose()
  hoursBefore: number
}

export class InterviewTemplateDto {
  @ApiProperty({ description: "Interview template unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID this template belongs to" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "Template name" })
  @Expose()
  name: string

  @ApiPropertyOptional({ description: "Template description", nullable: true })
  @Expose()
  description: string | null

  @ApiPropertyOptional({ description: "Department ID", nullable: true })
  @Expose()
  departmentId: string | null

  @ApiProperty({ description: "Interview duration in minutes (15-120)" })
  @Expose()
  duration: number

  @ApiProperty({ enum: InterviewFormat, description: "Interview format" })
  @Expose()
  format: InterviewFormat

  @ApiProperty({ description: "Number of interviewers (1-5)" })
  @Expose()
  interviewerCount: number

  @ApiProperty({
    type: [InterviewerSlotAssignmentDto],
    description: "Interviewer slot assignments",
  })
  @Expose()
  @Type(() => InterviewerSlotAssignmentDto)
  interviewerSlots: InterviewerSlotAssignmentDto[]

  @ApiProperty({ description: "Enable self-scheduling for candidates" })
  @Expose()
  enableSelfScheduling: boolean

  @ApiProperty({ description: "Scheduling window in days" })
  @Expose()
  schedulingWindowDays: number

  @ApiProperty({ description: "Buffer minutes between interviews" })
  @Expose()
  bufferMinutes: number

  @ApiProperty({ description: "Allow rescheduling" })
  @Expose()
  allowReschedule: boolean

  @ApiProperty({ description: "Maximum number of reschedules allowed" })
  @Expose()
  maxReschedules: number

  @ApiProperty({ description: "Reschedule deadline in hours before interview" })
  @Expose()
  rescheduleDeadlineHours: number

  @ApiProperty({ type: [ReminderConfigDto], description: "Reminder configurations" })
  @Expose()
  @Type(() => ReminderConfigDto)
  reminders: ReminderConfigDto[]

  @ApiPropertyOptional({ description: "Meeting description for calendar invite", nullable: true })
  @Expose()
  meetingDescription: string | null

  @ApiPropertyOptional({
    description: "Email template ID for booking notification",
    nullable: true,
  })
  @Expose()
  emailTemplateId: string | null

  @ApiPropertyOptional({ description: "Email sender account ID", nullable: true })
  @Expose()
  emailSenderAccountId: string | null

  @ApiProperty({ description: "Creator user ID" })
  @Expose()
  createdBy: string

  @ApiProperty({ description: "Template creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

export class InterviewTemplateWithDetailsDto extends InterviewTemplateDto {
  @ApiPropertyOptional({ type: UserSummaryDto, description: "Creator user details" })
  @Expose()
  @Type(() => UserSummaryDto)
  creator?: UserSummaryDto

  @ApiProperty({ description: "Number of journeys using this template" })
  @Expose()
  usageCount: number

  @ApiPropertyOptional({ description: "Department name", nullable: true })
  @Expose()
  departmentName?: string | null
}
