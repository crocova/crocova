import { ApiProperty } from "@nestjs/swagger"
import { JourneyNotificationChannel, NotificationTriggerCondition } from "@prisma/client"
import { Expose } from "class-transformer"

// Base notification DTO (shared fields)
class BaseNotificationDto {
  @ApiProperty({ description: "Notification unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ enum: JourneyNotificationChannel, description: "Notification channel" })
  @Expose()
  channel: JourneyNotificationChannel

  @ApiProperty({ enum: NotificationTriggerCondition, description: "When to trigger notification" })
  @Expose()
  triggerOn: NotificationTriggerCondition

  @ApiProperty({ description: "Whether the notification is enabled" })
  @Expose()
  isEnabled: boolean

  @ApiProperty({ description: "Channel-specific configuration" })
  @Expose()
  config: Record<string, unknown>

  @ApiProperty({ description: "Notification creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

// Step-level notification DTO
export class JourneyStepNotificationDto extends BaseNotificationDto {
  @ApiProperty({ description: "Step ID this notification belongs to" })
  @Expose()
  stepId: string
}

// Journey-level (trigger) notification DTO
export class JourneyNotificationDto extends BaseNotificationDto {
  @ApiProperty({ description: "Journey ID this notification belongs to" })
  @Expose()
  journeyId: string
}
