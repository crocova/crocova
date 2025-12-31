import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { JourneyStepType } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { JourneyStepNotificationDto } from "./journey-notification.dto"

// Response DTO for journey steps
export class JourneyStepDto {
  @ApiProperty({ description: "Step unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Journey ID this step belongs to" })
  @Expose()
  journeyId: string

  @ApiProperty({ description: "Step name" })
  @Expose()
  name: string

  @ApiProperty({ enum: JourneyStepType, description: "Step type" })
  @Expose()
  type: JourneyStepType

  @ApiProperty({ description: "Whether the step is enabled" })
  @Expose()
  isEnabled: boolean

  @ApiProperty({ description: "Whether this is the trigger step (step 0)" })
  @Expose()
  isTriggerStep: boolean

  @ApiProperty({ description: "Step configuration (polymorphic based on type)" })
  @Expose()
  config: Record<string, unknown>

  @ApiProperty({ description: "Fractional index for ordering" })
  @Expose()
  orderIndex: string

  @ApiPropertyOptional({ description: "Timeout in seconds", nullable: true })
  @Expose()
  timeoutSeconds: number | null

  @ApiProperty({ description: "Maximum retry attempts" })
  @Expose()
  maxRetries: number

  @ApiProperty({ description: "Delay between retries in milliseconds" })
  @Expose()
  retryDelayMs: number

  @ApiProperty({ description: "Step creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

// Step with notifications (used in journey details)
export class JourneyStepWithNotificationsDto extends JourneyStepDto {
  @ApiProperty({
    description: "Step notifications",
    type: [JourneyStepNotificationDto],
    isArray: true,
  })
  @Expose()
  @Type(() => JourneyStepNotificationDto)
  notifications: JourneyStepNotificationDto[]
}
