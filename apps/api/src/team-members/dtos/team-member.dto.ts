import { ApiProperty } from "@nestjs/swagger"
import { TeamRole } from "@prisma/client"
import { Exclude, Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class TeamMemberDto {
  @ApiProperty({ description: "Member record unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Team ID" })
  @Expose()
  teamId: string

  @ApiProperty({ description: "User ID" })
  @Expose()
  userId: string

  @ApiProperty({ enum: TeamRole, description: "Member role in the team" })
  @Expose()
  role: TeamRole

  @ApiProperty({ description: "Date when user joined the team" })
  @Expose()
  joinedAt: Date

  @ApiProperty({ description: "Record creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date

  @Exclude()
  deleted_at?: Date | null
}

export class TeamMemberWithUserDto extends TeamMemberDto {
  @ApiProperty({ type: UserSummaryDto, description: "User details" })
  @Expose()
  @Type(() => UserSummaryDto)
  user: UserSummaryDto
}
