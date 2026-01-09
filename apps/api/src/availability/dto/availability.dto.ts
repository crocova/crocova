import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose, Type } from "class-transformer"

export class InterviewerAvailabilityDto {
  @ApiProperty({ description: "Availability window unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Pool member ID" })
  @Expose()
  memberId: string

  @ApiProperty({ description: "Day of week (0=Sunday, 6=Saturday)" })
  @Expose()
  dayOfWeek: number

  @ApiProperty({ description: "Start time in HH:mm format", example: "09:00" })
  @Expose()
  startTime: string

  @ApiProperty({ description: "End time in HH:mm format", example: "17:00" })
  @Expose()
  endTime: string

  @ApiProperty({ description: "Timezone", example: "America/New_York" })
  @Expose()
  timezone: string

  @ApiProperty({ description: "Whether this is a recurring availability" })
  @Expose()
  isRecurring: boolean

  @ApiPropertyOptional({ description: "Effective from date" })
  @Expose()
  effectiveFrom: Date | null

  @ApiPropertyOptional({ description: "Effective to date" })
  @Expose()
  effectiveTo: Date | null

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

export class InterviewerBlockedTimeDto {
  @ApiProperty({ description: "Blocked time unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Pool member ID" })
  @Expose()
  memberId: string

  @ApiProperty({ description: "Block start time" })
  @Expose()
  startTime: Date

  @ApiProperty({ description: "Block end time" })
  @Expose()
  endTime: Date

  @ApiPropertyOptional({ description: "Reason for blocking" })
  @Expose()
  reason: string | null

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date
}

export class AvailableSlotDto {
  @ApiProperty({ description: "Slot start time" })
  @Expose()
  startTime: Date

  @ApiProperty({ description: "Slot end time" })
  @Expose()
  endTime: Date

  @ApiProperty({ description: "Pool member ID" })
  @Expose()
  memberId: string

  @ApiProperty({ description: "User ID of the interviewer" })
  @Expose()
  interviewerId: string

  @ApiProperty({ description: "Interviewer name" })
  @Expose()
  interviewerName: string

  @ApiPropertyOptional({ description: "Interviewer email" })
  @Expose()
  interviewerEmail?: string
}

export class MemberAvailabilityDto {
  @ApiProperty({ description: "Pool member ID" })
  @Expose()
  memberId: string

  @ApiProperty({ type: [InterviewerAvailabilityDto], description: "Availability windows" })
  @Expose()
  @Type(() => InterviewerAvailabilityDto)
  availabilities: InterviewerAvailabilityDto[]

  @ApiProperty({ type: [InterviewerBlockedTimeDto], description: "Blocked times" })
  @Expose()
  @Type(() => InterviewerBlockedTimeDto)
  blockedTimes: InterviewerBlockedTimeDto[]
}
