import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { InterviewFormat, InterviewStatus, ParticipantStatus } from "@prisma/client"
import { Expose, Type } from "class-transformer"
import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator"

/**
 * DTO for submitting a participant response (accept/decline/tentative)
 */
export class RespondToInterviewDto {
  @ApiProperty({
    enum: [ParticipantStatus.ACCEPTED, ParticipantStatus.DECLINED, ParticipantStatus.TENTATIVE],
    description: "Response status",
  })
  @IsEnum(ParticipantStatus)
  status: ParticipantStatus

  @ApiPropertyOptional({ description: "Reason for declining (if declining)" })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  declineReason?: string
}

/**
 * Minimal interview info for response result
 */
export class InterviewSummaryForResponseDto {
  @ApiProperty({ description: "Interview ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Interview title" })
  @Expose()
  title: string

  @ApiPropertyOptional({ description: "Scheduled date and time" })
  @Expose()
  scheduledAt: Date | null

  @ApiProperty({ description: "Duration in minutes" })
  @Expose()
  duration: number
}

/**
 * Participant summary for response result
 */
export class ParticipantSummaryDto {
  @ApiProperty({ enum: ParticipantStatus, description: "Current status" })
  @Expose()
  status: ParticipantStatus

  @ApiProperty({ description: "Whether attendance is required" })
  @Expose()
  isRequired: boolean
}

/**
 * DTO for the result of responding to an interview
 */
export class ParticipantResponseResultDto {
  @ApiProperty({ description: "Whether the response was successful" })
  @Expose()
  success: boolean

  @ApiProperty({ description: "Interview details" })
  @Expose()
  @Type(() => InterviewSummaryForResponseDto)
  interview: InterviewSummaryForResponseDto

  @ApiProperty({ description: "Participant details after response" })
  @Expose()
  @Type(() => ParticipantSummaryDto)
  participant: ParticipantSummaryDto
}

/**
 * Other participant info (for display on response page)
 */
export class OtherParticipantDto {
  @ApiProperty({ description: "Participant name" })
  @Expose()
  name: string

  @ApiProperty({ enum: ParticipantStatus, description: "Response status" })
  @Expose()
  status: ParticipantStatus
}

/**
 * Current participant info for the person responding
 */
export class CurrentParticipantDto {
  @ApiProperty({ description: "User ID" })
  @Expose()
  userId: string

  @ApiProperty({ description: "User name" })
  @Expose()
  name: string

  @ApiProperty({ description: "User email" })
  @Expose()
  email: string

  @ApiProperty({ enum: ParticipantStatus, description: "Current status" })
  @Expose()
  status: ParticipantStatus

  @ApiProperty({ description: "Whether attendance is required" })
  @Expose()
  isRequired: boolean

  @ApiPropertyOptional({ description: "Previous decline reason" })
  @Expose()
  declineReason: string | null
}

/**
 * Full interview details for the response page (GET endpoint)
 */
export class InterviewForResponseDto {
  @ApiProperty({ description: "Interview ID" })
  @Expose()
  id: string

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

  @ApiPropertyOptional({ description: "Timezone" })
  @Expose()
  timezone: string | null

  @ApiPropertyOptional({ description: "Meeting link" })
  @Expose()
  meetingLink: string | null

  @ApiProperty({ description: "Candidate name" })
  @Expose()
  candidateName: string

  @ApiProperty({ description: "Other participants" })
  @Expose()
  @Type(() => OtherParticipantDto)
  otherParticipants: OtherParticipantDto[]

  @ApiProperty({ description: "Current participant details" })
  @Expose()
  @Type(() => CurrentParticipantDto)
  currentParticipant: CurrentParticipantDto
}
