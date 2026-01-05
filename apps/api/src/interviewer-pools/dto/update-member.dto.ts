import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsBoolean, IsInt, IsOptional, Max, Min } from "class-validator"

export class UpdatePoolMemberDto {
  @ApiPropertyOptional({ description: "Max interviews per day" })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  maxInterviewsPerDay?: number

  @ApiPropertyOptional({ description: "Max interviews per week" })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  maxInterviewsPerWeek?: number

  @ApiPropertyOptional({ description: "Whether member is available for interviews" })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean
}
