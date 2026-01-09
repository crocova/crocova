import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsDateString, IsOptional, IsString, MaxLength } from "class-validator"

export class CreateBlockedTimeDto {
  @ApiProperty({ description: "Block start time (ISO 8601)" })
  @IsDateString()
  startTime: string

  @ApiProperty({ description: "Block end time (ISO 8601)" })
  @IsDateString()
  endTime: string

  @ApiPropertyOptional({ description: "Reason for blocking this time" })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string
}
