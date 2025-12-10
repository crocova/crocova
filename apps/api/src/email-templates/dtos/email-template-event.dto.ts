import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { EmailTemplateEventAction } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class EmailTemplateEventDto {
  @ApiProperty({ description: "Event unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ enum: EmailTemplateEventAction, description: "Event action type" })
  @Expose()
  action: EmailTemplateEventAction

  @ApiProperty({ description: "Email template ID" })
  @Expose()
  templateId: string

  @ApiProperty({ description: "Organization ID" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "User who performed the action" })
  @Expose()
  userId: string

  @ApiPropertyOptional({ description: "Additional metadata", nullable: true })
  @Expose()
  metadata: Record<string, unknown> | null

  @ApiProperty({ description: "Event creation date" })
  @Expose()
  createdAt: Date

  @ApiPropertyOptional({ description: "User who performed the action", type: UserSummaryDto })
  @Expose()
  @Type(() => UserSummaryDto)
  user?: UserSummaryDto | null
}
