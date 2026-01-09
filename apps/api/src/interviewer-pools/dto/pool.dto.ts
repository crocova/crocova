import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { PoolSelectionMode } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class InterviewerPoolDto {
  @ApiProperty({ description: "Pool unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID this pool belongs to" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "Pool name" })
  @Expose()
  name: string

  @ApiPropertyOptional({ description: "Pool description", nullable: true })
  @Expose()
  description: string | null

  @ApiProperty({ enum: PoolSelectionMode, description: "How interviewers are selected" })
  @Expose()
  selectionMode: PoolSelectionMode

  @ApiProperty({ description: "ID of user who created the pool" })
  @Expose()
  createdById: string

  @ApiProperty({ description: "Pool creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

export class InterviewerPoolMemberDto {
  @ApiProperty({ description: "Member unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Pool ID" })
  @Expose()
  poolId: string

  @ApiProperty({ description: "User ID" })
  @Expose()
  userId: string

  @ApiProperty({ description: "Max interviews per day" })
  @Expose()
  maxInterviewsPerDay: number

  @ApiProperty({ description: "Max interviews per week" })
  @Expose()
  maxInterviewsPerWeek: number

  @ApiProperty({ description: "Whether member is available for interviews" })
  @Expose()
  isAvailable: boolean

  @ApiProperty({ description: "Total assignment count" })
  @Expose()
  assignmentCount: number

  @ApiProperty({ description: "Number of interviews scheduled for current week", default: 0 })
  @Expose()
  currentWeekLoad: number

  @ApiPropertyOptional({ description: "Last time assigned to an interview" })
  @Expose()
  lastAssignedAt: Date | null

  @ApiProperty({ description: "Date when member joined the pool" })
  @Expose()
  joinedAt: Date
}

export class InterviewerPoolMemberWithUserDto extends InterviewerPoolMemberDto {
  @ApiProperty({ type: UserSummaryDto, description: "User details" })
  @Expose()
  @Type(() => UserSummaryDto)
  user: UserSummaryDto
}

export class InterviewerPoolWithDetailsDto extends InterviewerPoolDto {
  @ApiPropertyOptional({ type: UserSummaryDto, description: "User who created the pool" })
  @Expose()
  @Type(() => UserSummaryDto)
  creator?: UserSummaryDto

  @ApiPropertyOptional({ description: "Number of members in the pool" })
  @Expose()
  memberCount?: number

  @ApiPropertyOptional({ description: "Number of available members (isAvailable = true)" })
  @Expose()
  availableMemberCount?: number

  @ApiPropertyOptional({ description: "Total interviews scheduled this week across all members" })
  @Expose()
  scheduledThisWeek?: number

  @ApiPropertyOptional({ description: "Total interviews completed this week across all members" })
  @Expose()
  finishedThisWeek?: number

  @ApiPropertyOptional({
    description: "Remaining interview capacity this week (total slots - scheduled)",
  })
  @Expose()
  openSlotsThisWeek?: number
}

export class InterviewerPoolWithMembersDto extends InterviewerPoolWithDetailsDto {
  @ApiProperty({ type: [InterviewerPoolMemberWithUserDto], description: "Pool members" })
  @Expose()
  @Type(() => InterviewerPoolMemberWithUserDto)
  members: InterviewerPoolMemberWithUserDto[]
}
