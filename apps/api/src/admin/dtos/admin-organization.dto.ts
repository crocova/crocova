import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { OrganizationPlan, OrganizationStatus } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class AdminOrganizationDto {
  @ApiProperty({ description: "Organization ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization name" })
  @Expose()
  name: string

  @ApiProperty({ description: "Organization slug" })
  @Expose()
  slug: string

  @ApiPropertyOptional({ description: "Organization description" })
  @Expose()
  description: string | null

  @ApiProperty({ enum: OrganizationStatus, description: "Organization status" })
  @Expose()
  status: OrganizationStatus

  @ApiPropertyOptional({ enum: OrganizationPlan, description: "Organization plan" })
  @Expose()
  plan: OrganizationPlan | null

  @ApiProperty({ description: "Number of members" })
  @Expose()
  memberCount: number

  @ApiPropertyOptional({ type: UserSummaryDto, description: "Organization owner" })
  @Expose()
  @Type(() => UserSummaryDto)
  owner: UserSummaryDto | null

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date
}
