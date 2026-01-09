import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Transform } from "class-transformer"
import { IsDateString, IsInt, IsOptional, IsString, Max, Min } from "class-validator"

export class GetAvailableSlotsQueryDto {
  @ApiProperty({ description: "Start date for availability search (ISO 8601)" })
  @IsDateString()
  startDate: string

  @ApiProperty({ description: "End date for availability search (ISO 8601)" })
  @IsDateString()
  endDate: string

  @ApiProperty({ description: "Interview duration in minutes", example: 60 })
  @IsInt()
  @Min(15)
  @Max(480)
  @Transform(({ value }) => parseInt(value, 10))
  duration: number

  @ApiPropertyOptional({ description: "Timezone for results", example: "America/New_York" })
  @IsOptional()
  @IsString()
  timezone?: string

  @ApiPropertyOptional({ description: "Pool ID to get slots from" })
  @IsOptional()
  @IsString()
  poolId?: string
}

export class GetBookingSlotsQueryDto {
  @ApiProperty({ description: "Start date for availability search (ISO 8601)" })
  @IsDateString()
  startDate: string

  @ApiPropertyOptional({ description: "End date for availability search (ISO 8601)" })
  @IsOptional()
  @IsDateString()
  endDate?: string

  @ApiPropertyOptional({ description: "Timezone for results", example: "America/New_York" })
  @IsOptional()
  @IsString()
  timezone?: string
}
