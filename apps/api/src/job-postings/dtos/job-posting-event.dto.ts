import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { JobPostingEventAction } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class JobPostingEventDto {
  @ApiProperty({ description: "Event unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ enum: JobPostingEventAction, description: "Event action type" })
  @Expose()
  action: JobPostingEventAction

  @ApiProperty({ description: "Job posting ID" })
  @Expose()
  jobPostingId: string

  @ApiPropertyOptional({ description: "User ID who triggered the event", nullable: true })
  @Expose()
  userId: string | null

  @ApiPropertyOptional({ description: "Event metadata", nullable: true })
  @Expose()
  metadata: Record<string, unknown> | null

  @ApiProperty({ description: "Event creation date" })
  @Expose()
  createdAt: Date

  @ApiPropertyOptional({ description: "User who triggered the event", type: UserSummaryDto })
  @Expose()
  @Type(() => UserSummaryDto)
  user?: UserSummaryDto | null
}
