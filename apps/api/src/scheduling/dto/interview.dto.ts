import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { InterviewFormat, InterviewStatus, ParticipantStatus } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class InterviewParticipantDto {
  @ApiProperty({ description: "Participant unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Interview ID" })
  @Expose()
  interviewId: string

  @ApiProperty({ description: "User ID" })
  @Expose()
  userId: string

  @ApiProperty({ description: "Whether attendance is required" })
  @Expose()
  isRequired: boolean

  @ApiProperty({ enum: ParticipantStatus, description: "Response status" })
  @Expose()
  status: ParticipantStatus

  @ApiPropertyOptional({ description: "Decline reason if declined" })
  @Expose()
  declineReason: string | null

  @ApiPropertyOptional({ description: "External calendar event ID" })
  @Expose()
  calendarEventId: string | null

  @ApiPropertyOptional({ description: "Response token for accept/decline links" })
  @Expose()
  responseToken: string | null
}

export class InterviewParticipantWithUserDto extends InterviewParticipantDto {
  @ApiProperty({ type: UserSummaryDto, description: "User details" })
  @Expose()
  @Type(() => UserSummaryDto)
  user: UserSummaryDto
}

export class ScheduledInterviewDto {
  @ApiProperty({ description: "Interview unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID" })
  @Expose()
  organizationId: string

  @ApiPropertyOptional({ description: "Journey execution ID if part of a journey" })
  @Expose()
  journeyExecutionId: string | null

  @ApiPropertyOptional({ description: "Interview template ID" })
  @Expose()
  templateId: string | null

  @ApiProperty({ description: "Interview title" })
  @Expose()
  title: string

  @ApiPropertyOptional({ description: "Interview description" })
  @Expose()
  description: string | null

  @ApiProperty({ description: "Duration in minutes" })
  @Expose()
  duration: number

  @ApiProperty({ enum: InterviewFormat, description: "Interview format" })
  @Expose()
  format: InterviewFormat

  @ApiProperty({ enum: InterviewStatus, description: "Interview status" })
  @Expose()
  status: InterviewStatus

  @ApiPropertyOptional({ description: "Scheduled date and time" })
  @Expose()
  scheduledAt: Date | null

  @ApiPropertyOptional({ description: "Timezone for the interview" })
  @Expose()
  timezone: string | null

  @ApiPropertyOptional({ description: "Meeting link (video call URL)" })
  @Expose()
  meetingLink: string | null

  @ApiProperty({ description: "Unique booking token for scheduling" })
  @Expose()
  bookingToken: string

  @ApiProperty({ description: "Candidate email" })
  @Expose()
  candidateEmail: string

  @ApiProperty({ description: "Candidate name" })
  @Expose()
  candidateName: string

  @ApiPropertyOptional({ description: "When booking link was sent" })
  @Expose()
  bookingLinkSentAt: Date | null

  @ApiPropertyOptional({ description: "When interview was confirmed" })
  @Expose()
  confirmedAt: Date | null

  @ApiPropertyOptional({ description: "When interview was completed" })
  @Expose()
  completedAt: Date | null

  @ApiProperty({ description: "Number of times rescheduled" })
  @Expose()
  rescheduleCount: number

  @ApiProperty({ description: "Maximum allowed reschedules" })
  @Expose()
  maxReschedules: number

  @ApiPropertyOptional({ description: "Buffer minutes between interviews" })
  @Expose()
  bufferMinutes: number | null

  @ApiPropertyOptional({ description: "Scheduling window in days" })
  @Expose()
  schedulingWindowDays: number | null

  @ApiPropertyOptional({ description: "Reschedule deadline in hours before interview" })
  @Expose()
  rescheduleDeadlineHours: number | null

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

export class ScheduledInterviewWithParticipantsDto extends ScheduledInterviewDto {
  @ApiPropertyOptional({ description: "Organization name" })
  @Expose()
  organizationName: string | null

  @ApiPropertyOptional({ description: "Organization logo URL" })
  @Expose()
  organizationLogo: string | null

  @ApiProperty({ type: [InterviewParticipantWithUserDto], description: "Interview participants" })
  @Expose()
  @Type(() => InterviewParticipantWithUserDto)
  participants: InterviewParticipantWithUserDto[]
}
