import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { OrganizationPlan, OrganizationStatus } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class OrganizationDto {
  @ApiProperty({ description: "Organization unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization name" })
  @Expose()
  name: string

  @ApiProperty({ description: "Organization slug (URL-friendly name)" })
  @Expose()
  slug: string

  @ApiPropertyOptional({ description: "Organization description", nullable: true })
  @Expose()
  description: string | null

  @ApiPropertyOptional({ description: "Organization logo URL", nullable: true })
  @Expose()
  logo: string | null

  @ApiPropertyOptional({ description: "Organization website", nullable: true })
  @Expose()
  website: string | null

  @ApiPropertyOptional({ description: "Billing email address", nullable: true })
  @Expose()
  billingEmail: string | null

  @ApiProperty({ enum: OrganizationPlan, description: "Organization plan" })
  @Expose()
  plan: OrganizationPlan

  @ApiPropertyOptional({ description: "Plan expiration date", nullable: true })
  @Expose()
  planValidUntil: Date | null

  @ApiProperty({ enum: OrganizationStatus, description: "Organization status" })
  @Expose()
  status: OrganizationStatus

  @ApiProperty({ description: "Organization settings" })
  @Expose()
  settings: Record<string, unknown>

  @ApiProperty({ description: "Owner user ID" })
  @Expose()
  ownerId: string

  @ApiProperty({ description: "Country ID" })
  @Expose()
  countryId: string

  @ApiProperty({ description: "Default locale for the organization", example: "en" })
  @Expose()
  defaultLocale: string

  @ApiPropertyOptional({ description: "Country name for display", nullable: true })
  @Expose()
  countryName: string | null

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

export class OrganizationWithDetailsDto extends OrganizationDto {
  @ApiPropertyOptional({ type: UserSummaryDto, description: "Organization owner" })
  @Expose()
  @Type(() => UserSummaryDto)
  owner?: UserSummaryDto

  @ApiPropertyOptional({ description: "Number of members in the organization" })
  @Expose()
  memberCount?: number

  @ApiPropertyOptional({ description: "Number of teams in the organization" })
  @Expose()
  teamCount?: number
}

export class CustomRoleBasicDto {
  @ApiProperty({ description: "Role ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Role name" })
  @Expose()
  name: string

  @ApiPropertyOptional({ description: "Role color", nullable: true })
  @Expose()
  color: string | null
}

export class OrganizationWithUserRoleDto extends OrganizationDto {
  @ApiPropertyOptional({ description: "Number of members in the organization" })
  @Expose()
  memberCount?: number

  @ApiProperty({ description: "Whether the current user is the organization owner" })
  @Expose()
  isOwner: boolean

  @ApiPropertyOptional({
    type: () => CustomRoleBasicDto,
    description: "Custom role assigned to the current user",
    nullable: true,
  })
  @Expose()
  @Type(() => CustomRoleBasicDto)
  customRole?: CustomRoleBasicDto | null
}

export class SwitchOrganizationResponseDto {
  @ApiProperty({ description: "Whether the switch was successful" })
  @Expose()
  success: boolean

  @ApiProperty({ description: "The organization ID that was switched to" })
  @Expose()
  organizationId: string
}
