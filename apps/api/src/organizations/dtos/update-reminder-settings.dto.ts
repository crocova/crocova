import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from "class-validator"

class ReminderTimeDto {
  @ApiProperty({
    description: "Hours before the interview to send reminder (0.25 = 15 minutes)",
    example: 24,
    minimum: 0.083, // ~5 minutes
    maximum: 168, // 7 days
  })
  @IsNumber()
  @Min(0.083, { message: "Minimum reminder time is 5 minutes (0.083 hours)" })
  @Max(168, { message: "Maximum reminder time is 7 days (168 hours)" })
  hoursBefore: number
}

class RecipientsDto {
  @ApiProperty({ description: "Send reminders to candidates", example: true })
  @IsBoolean()
  candidates: boolean

  @ApiProperty({ description: "Send reminders to interviewers", example: true })
  @IsBoolean()
  interviewers: boolean
}

class QuietHoursDto {
  @ApiProperty({ description: "Enable quiet hours", example: false })
  @IsBoolean()
  enabled: boolean

  @ApiProperty({ description: "Start hour (0-23)", example: 22, minimum: 0, maximum: 23 })
  @IsInt()
  @Min(0)
  @Max(23)
  startHour: number

  @ApiProperty({ description: "End hour (0-23)", example: 7, minimum: 0, maximum: 23 })
  @IsInt()
  @Min(0)
  @Max(23)
  endHour: number
}

export class UpdateReminderSettingsDto {
  @ApiProperty({ description: "Enable or disable reminders globally", example: true })
  @IsBoolean()
  enabled: boolean

  @ApiProperty({
    description: "List of reminder times",
    type: [ReminderTimeDto],
    example: [{ hoursBefore: 24 }, { hoursBefore: 2 }, { hoursBefore: 0.25 }],
  })
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(10, { message: "Maximum 10 reminder times allowed" })
  @ValidateNested({ each: true })
  @Type(() => ReminderTimeDto)
  reminders: ReminderTimeDto[]

  @ApiProperty({ description: "Who receives reminders", type: RecipientsDto })
  @IsObject()
  @ValidateNested()
  @Type(() => RecipientsDto)
  recipients: RecipientsDto

  @ApiPropertyOptional({ description: "Quiet hours configuration", type: QuietHoursDto })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => QuietHoursDto)
  quietHours?: QuietHoursDto
}
