import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { ApplicationEventAction } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class ApplicationEventDto {
  @ApiProperty({ description: "Event unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ enum: ApplicationEventAction, description: "Event action" })
  @Expose()
  action: ApplicationEventAction

  @ApiProperty({ description: "Application ID" })
  @Expose()
  applicationId: string

  @ApiPropertyOptional({ description: "User who performed the action", nullable: true })
  @Expose()
  userId: string | null

  @ApiPropertyOptional({ description: "Event metadata", nullable: true })
  @Expose()
  metadata: Record<string, unknown> | null

  @ApiProperty({ description: "Event timestamp" })
  @Expose()
  createdAt: Date

  @ApiPropertyOptional({ description: "User who performed the action", type: UserSummaryDto })
  @Expose()
  @Type(() => UserSummaryDto)
  user?: UserSummaryDto | null
}
