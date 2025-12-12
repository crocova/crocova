import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { JourneyStatus, JourneyTriggerType } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { JourneyNotificationDto } from "./journey-notification.dto"
import { JourneyStepWithNotificationsDto } from "./journey-step.dto"

// Base Journey DTO (for simple responses)
export class JourneyDto {
  @ApiProperty({ description: "Journey unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID this journey belongs to" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "Journey name" })
  @Expose()
  name: string

  @ApiPropertyOptional({ description: "Journey description", nullable: true })
  @Expose()
  description: string | null

  @ApiProperty({ enum: JourneyStatus, description: "Journey status" })
  @Expose()
  status: JourneyStatus

  @ApiProperty({ enum: JourneyTriggerType, description: "Trigger type" })
  @Expose()
  triggerType: JourneyTriggerType

  @ApiProperty({ description: "Trigger configuration (polymorphic based on triggerType)" })
  @Expose()
  triggerConfig: Record<string, unknown>

  @ApiProperty({ description: "Journey version number" })
  @Expose()
  version: number

  @ApiProperty({ description: "ID of user who created the journey" })
  @Expose()
  createdById: string

  @ApiPropertyOptional({ description: "ID of user who last updated the journey", nullable: true })
  @Expose()
  updatedById: string | null

  @ApiProperty({ description: "Journey creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

// Job posting summary for journey list (minimal)
export class JourneyJobPostingListDto {
  @ApiProperty({ description: "Job posting ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Job posting title" })
  @Expose()
  title: string
}

// Summary DTO for list views (lightweight)
export class JourneySummaryDto {
  @ApiProperty({ description: "Journey unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Journey name" })
  @Expose()
  name: string

  @ApiPropertyOptional({ description: "Journey description", nullable: true })
  @Expose()
  description: string | null

  @ApiProperty({ enum: JourneyStatus, description: "Journey status" })
  @Expose()
  status: JourneyStatus

  @ApiProperty({ enum: JourneyTriggerType, description: "Trigger type" })
  @Expose()
  triggerType: JourneyTriggerType

  @ApiProperty({ description: "Number of steps in this journey" })
  @Expose()
  stepCount: number

  @ApiProperty({ description: "Number of notifications configured" })
  @Expose()
  notificationCount: number

  @ApiProperty({ description: "Number of active executions" })
  @Expose()
  activeExecutionCount: number

  @ApiProperty({
    description: "Job postings associated with this journey",
    type: [JourneyJobPostingListDto],
  })
  @Expose()
  @Type(() => JourneyJobPostingListDto)
  jobPostings: JourneyJobPostingListDto[]

  @ApiProperty({ description: "Journey creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

// Job posting summary for journey details
export class JourneyJobPostingSummaryDto {
  @ApiProperty({ description: "Job posting ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Job posting title" })
  @Expose()
  title: string

  @ApiProperty({ description: "Job posting status" })
  @Expose()
  status: string
}

// Full details DTO with steps, notifications, and job postings
export class JourneyWithDetailsDto extends JourneyDto {
  @ApiPropertyOptional({ description: "User who created the journey", type: UserSummaryDto })
  @Expose()
  @Type(() => UserSummaryDto)
  createdBy?: UserSummaryDto

  @ApiPropertyOptional({
    description: "User who last updated the journey",
    type: UserSummaryDto,
    nullable: true,
  })
  @Expose()
  @Type(() => UserSummaryDto)
  updatedBy?: UserSummaryDto | null

  @ApiProperty({
    description: "Journey steps ordered by position",
    type: [JourneyStepWithNotificationsDto],
    isArray: true,
  })
  @Expose()
  @Type(() => JourneyStepWithNotificationsDto)
  steps: JourneyStepWithNotificationsDto[]

  @ApiProperty({
    description: "Trigger-level notifications",
    type: [JourneyNotificationDto],
    isArray: true,
  })
  @Expose()
  @Type(() => JourneyNotificationDto)
  triggerNotifications: JourneyNotificationDto[]

  @ApiProperty({
    description: "Job postings that trigger this journey",
    type: [JourneyJobPostingSummaryDto],
    isArray: true,
  })
  @Expose()
  @Type(() => JourneyJobPostingSummaryDto)
  jobPostings: JourneyJobPostingSummaryDto[]

  @ApiPropertyOptional({ description: "Number of total executions" })
  @Expose()
  executionCount?: number

  @ApiPropertyOptional({ description: "Number of active executions" })
  @Expose()
  activeExecutionCount?: number
}
