import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { InvitationStatus, UserRole } from "@prisma/client"
import { Exclude, Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class InvitationDto {
  @ApiProperty({ description: "Invitation unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Invited user email" })
  @Expose()
  email: string

  @ApiProperty({ description: "Invitation token" })
  @Expose()
  token: string

  @ApiProperty({ enum: UserRole, description: "Role assigned to invited user" })
  @Expose()
  role: UserRole

  @ApiProperty({ enum: InvitationStatus, description: "Invitation status" })
  @Expose()
  status: InvitationStatus

  @ApiPropertyOptional({ description: "Optional invitation message", nullable: true })
  @Expose()
  message: string | null

  @ApiPropertyOptional({ description: "ID of user who sent the invitation", nullable: true })
  @Expose()
  invitedBy: string | null

  @ApiProperty({ description: "Invitation expiration date" })
  @Expose()
  expiresAt: Date

  @ApiPropertyOptional({ description: "Date when invitation was accepted", nullable: true })
  @Expose()
  acceptedAt: Date | null

  @ApiProperty({ description: "Invitation creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date

  @Exclude()
  deleted_at?: Date | null
}

export class InvitationWithInviterDto extends InvitationDto {
  @ApiPropertyOptional({ type: UserSummaryDto, description: "User who sent the invitation" })
  @Expose()
  @Type(() => UserSummaryDto)
  inviter?: UserSummaryDto

  @ApiPropertyOptional({ type: UserSummaryDto, description: "User who accepted the invitation" })
  @Expose()
  @Type(() => UserSummaryDto)
  user?: UserSummaryDto
}
