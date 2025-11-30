import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { MemberStatus, OrganizationRole } from "@prisma/client"
import { Exclude, Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class OrganizationMemberDto {
  @ApiProperty({ description: "Member record unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "User ID" })
  @Expose()
  userId: string

  @ApiProperty({ enum: OrganizationRole, description: "Member role in the organization" })
  @Expose()
  role: OrganizationRole

  @ApiProperty({ enum: MemberStatus, description: "Member status" })
  @Expose()
  status: MemberStatus

  @ApiPropertyOptional({ description: "Custom permissions", nullable: true })
  @Expose()
  permissions: Record<string, unknown> | null

  @ApiPropertyOptional({ description: "ID of user who invited this member", nullable: true })
  @Expose()
  invitedBy: string | null

  @ApiProperty({ description: "Date when the user joined the organization" })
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

export class OrganizationMemberWithUserDto extends OrganizationMemberDto {
  @ApiProperty({ type: UserSummaryDto, description: "User details" })
  @Expose()
  @Type(() => UserSummaryDto)
  user: UserSummaryDto
}
