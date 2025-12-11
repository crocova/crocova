import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { JourneyEventAction } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class JourneyEventDto {
  @ApiProperty({ description: "Event unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ enum: JourneyEventAction, description: "Event action type" })
  @Expose()
  action: JourneyEventAction

  @ApiPropertyOptional({ description: "Journey ID (if applicable)", nullable: true })
  @Expose()
  journeyId: string | null

  @ApiPropertyOptional({ description: "Execution ID (if applicable)", nullable: true })
  @Expose()
  executionId: string | null

  @ApiPropertyOptional({ description: "Step ID (if applicable)", nullable: true })
  @Expose()
  stepId: string | null

  @ApiProperty({ description: "Organization ID" })
  @Expose()
  organizationId: string

  @ApiPropertyOptional({ description: "User ID who performed the action", nullable: true })
  @Expose()
  userId: string | null

  @ApiPropertyOptional({ description: "Event metadata", nullable: true })
  @Expose()
  metadata: Record<string, unknown> | null

  @ApiProperty({ description: "Event creation date" })
  @Expose()
  createdAt: Date

  @ApiPropertyOptional({
    description: "User who performed the action",
    type: UserSummaryDto,
    nullable: true,
  })
  @Expose()
  @Type(() => UserSummaryDto)
  user?: UserSummaryDto | null
}

export class JourneyEventsResponseDto {
  @ApiProperty({ description: "List of journey events", type: [JourneyEventDto] })
  @Expose()
  @Type(() => JourneyEventDto)
  data: JourneyEventDto[]

  @ApiProperty({ description: "Total count of events" })
  @Expose()
  total: number
}
