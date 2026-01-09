import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { ReminderRecipientType, ReminderStatus, ReminderType } from "@prisma/client"
import { Expose } from "class-transformer"

export class InterviewReminderDto {
  @ApiProperty({ description: "Reminder unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "Interview ID" })
  @Expose()
  interviewId: string

  @ApiProperty({ enum: ReminderType, description: "Type of reminder (24h, 1h, 15m)" })
  @Expose()
  reminderType: ReminderType

  @ApiProperty({ description: "When the reminder is scheduled to be sent" })
  @Expose()
  scheduledFor: Date

  @ApiProperty({ description: "Recipient email address" })
  @Expose()
  recipientEmail: string

  @ApiProperty({ enum: ReminderRecipientType, description: "Recipient type" })
  @Expose()
  recipientType: ReminderRecipientType

  @ApiProperty({ enum: ReminderStatus, description: "Reminder status" })
  @Expose()
  status: ReminderStatus

  @ApiPropertyOptional({ description: "When the reminder was sent" })
  @Expose()
  sentAt: Date | null

  @ApiPropertyOptional({ description: "Error message if sending failed" })
  @Expose()
  error: string | null

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date
}
