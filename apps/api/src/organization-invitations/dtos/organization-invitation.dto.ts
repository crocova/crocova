import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { InvitationStatus, OrganizationRole } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { TimezoneDto } from "../../timezones/dto/timezone.dto"

/**
 * Custom role summary for invitation responses.
 */
export class CustomRoleSummaryDto {
  @ApiProperty({ description: "Role ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Role name" })
  @Expose()
  name: string

  @ApiPropertyOptional({ description: "Role description", nullable: true })
  @Expose()
  description: string | null

  @ApiPropertyOptional({ description: "UI badge color", nullable: true })
  @Expose()
  color: string | null
}

export class OrganizationSummaryDto {
  @ApiProperty({ description: "Organization ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization name" })
  @Expose()
  name: string

  @ApiProperty({ description: "Organization slug" })
  @Expose()
  slug: string

  @ApiPropertyOptional({ description: "Organization description", nullable: true })
  @Expose()
  description?: string | null
}

export class OrganizationInvitationDto {
  @ApiProperty({ description: "Invitation unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "Invited user email" })
  @Expose()
  email: string

  @ApiProperty({ description: "Invitation token" })
  @Expose()
  token: string

  @ApiProperty({ enum: OrganizationRole, description: "Legacy role assigned to invited user" })
  @Expose()
  role: OrganizationRole

  @ApiPropertyOptional({ description: "Custom role ID assigned to invited user", nullable: true })
  @Expose()
  customRoleId: string | null

  @ApiPropertyOptional({
    type: () => CustomRoleSummaryDto,
    description: "Custom role assigned to invited user",
    nullable: true,
  })
  @Expose()
  @Type(() => CustomRoleSummaryDto)
  customRole: CustomRoleSummaryDto | null

  @ApiProperty({ enum: InvitationStatus, description: "Invitation status" })
  @Expose()
  status: InvitationStatus

  @ApiPropertyOptional({ description: "Optional invitation message", nullable: true })
  @Expose()
  message: string | null

  @ApiProperty({ description: "ID of user who sent the invitation" })
  @Expose()
  invitedBy: string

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

  @ApiProperty({ description: "Timezone ID for the invited user" })
  @Expose()
  timezoneId: string

  @ApiProperty({ description: "Timezone for the invited user", type: () => TimezoneDto })
  @Expose()
  @Type(() => TimezoneDto)
  timezone: TimezoneDto
}

export class OrganizationInvitationWithDetailsDto extends OrganizationInvitationDto {
  @ApiPropertyOptional({ type: UserSummaryDto, description: "User who sent the invitation" })
  @Expose()
  @Type(() => UserSummaryDto)
  inviter?: UserSummaryDto

  @ApiPropertyOptional({ type: OrganizationSummaryDto, description: "Organization details" })
  @Expose()
  @Type(() => OrganizationSummaryDto)
  organization?: OrganizationSummaryDto
}

export class ValidateTokenResponseDto {
  @ApiProperty({ description: "Whether the token is valid" })
  @Expose()
  valid: boolean

  @ApiProperty({ description: "Invited email address" })
  @Expose()
  email: string

  @ApiProperty({ enum: OrganizationRole, description: "Assigned role (legacy)" })
  @Expose()
  role: OrganizationRole

  @ApiPropertyOptional({
    type: () => CustomRoleSummaryDto,
    description: "Custom role assigned",
    nullable: true,
  })
  @Expose()
  @Type(() => CustomRoleSummaryDto)
  customRole?: CustomRoleSummaryDto | null

  @ApiPropertyOptional({ type: OrganizationSummaryDto, description: "Organization details" })
  @Expose()
  @Type(() => OrganizationSummaryDto)
  organization?: OrganizationSummaryDto
}

export class AcceptInvitationResponseDto {
  @ApiProperty({ description: "Whether the acceptance was successful" })
  @Expose()
  success: boolean

  @ApiProperty({ description: "Organization ID the user joined" })
  @Expose()
  organizationId: string
}
