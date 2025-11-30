import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { TeamRole } from "@prisma/client"
import { Exclude, Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class TeamDto {
  @ApiProperty({ description: "Team unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID this team belongs to" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "Team name" })
  @Expose()
  name: string

  @ApiPropertyOptional({ description: "Team description", nullable: true })
  @Expose()
  description: string | null

  @ApiProperty({ description: "Team settings" })
  @Expose()
  settings: Record<string, unknown>

  @ApiProperty({ description: "ID of user who created the team" })
  @Expose()
  createdById: string

  @ApiProperty({ description: "Team creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date

  @Exclude()
  deleted_at?: Date | null
}

export class TeamMemberSummaryDto {
  @ApiProperty({ description: "User ID" })
  @Expose()
  userId: string

  @ApiProperty({ enum: TeamRole, description: "Member role in the team" })
  @Expose()
  role: TeamRole

  @ApiProperty({ description: "Date when user joined the team" })
  @Expose()
  joinedAt: Date

  @ApiProperty({ type: UserSummaryDto, description: "User details" })
  @Expose()
  @Type(() => UserSummaryDto)
  user: UserSummaryDto
}

export class TeamWithDetailsDto extends TeamDto {
  @ApiPropertyOptional({ type: UserSummaryDto, description: "User who created the team" })
  @Expose()
  @Type(() => UserSummaryDto)
  createdBy?: UserSummaryDto

  @ApiPropertyOptional({ description: "Number of members in the team" })
  @Expose()
  memberCount?: number
}

export class TeamWithMembersDto extends TeamWithDetailsDto {
  @ApiProperty({ type: [TeamMemberSummaryDto], description: "Team members" })
  @Expose()
  @Type(() => TeamMemberSummaryDto)
  members: TeamMemberSummaryDto[]
}
