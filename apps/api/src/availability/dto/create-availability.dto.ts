import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateNested,
} from "class-validator"

export class AvailabilityWindowDto {
  @ApiProperty({ description: "Day of week (0=Sunday, 6=Saturday)", example: 1 })
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek: number

  @ApiProperty({ description: "Start time in HH:mm format", example: "09:00" })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: "startTime must be in HH:mm format",
  })
  startTime: string

  @ApiProperty({ description: "End time in HH:mm format", example: "17:00" })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: "endTime must be in HH:mm format",
  })
  endTime: string
}

export class CreateAvailabilityDto {
  @ApiProperty({ description: "Timezone", example: "America/New_York" })
  @IsString()
  timezone: string

  @ApiProperty({
    type: [AvailabilityWindowDto],
    description: "List of availability windows",
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(21) // Max 3 windows per day
  @ValidateNested({ each: true })
  @Type(() => AvailabilityWindowDto)
  windows: AvailabilityWindowDto[]

  @ApiPropertyOptional({ description: "Whether this is recurring", default: true })
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean

  @ApiPropertyOptional({ description: "Effective from date (ISO 8601)" })
  @IsOptional()
  @IsDateString()
  effectiveFrom?: string

  @ApiPropertyOptional({ description: "Effective to date (ISO 8601)" })
  @IsOptional()
  @IsDateString()
  effectiveTo?: string
}
