import { ApiPropertyOptional } from "@nestjs/swagger"
import { JourneyStatus, JourneyTriggerType } from "@prisma/client"
import { Type } from "class-transformer"
import { IsEnum, IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator"

export class JourneyQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1, description: "Page number" })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100, description: "Items per page" })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20

  @ApiPropertyOptional({ description: "Search query for name or description" })
  @IsOptional()
  @IsString()
  search?: string

  @ApiPropertyOptional({ enum: JourneyStatus, description: "Filter by status" })
  @IsOptional()
  @IsEnum(JourneyStatus, { message: "Invalid journey status" })
  status?: JourneyStatus

  @ApiPropertyOptional({ enum: JourneyTriggerType, description: "Filter by trigger type" })
  @IsOptional()
  @IsEnum(JourneyTriggerType, { message: "Invalid trigger type" })
  triggerType?: JourneyTriggerType

  @ApiPropertyOptional({
    description: "Field to sort by",
    enum: ["name", "status", "triggerType", "createdAt", "updatedAt"],
    default: "createdAt",
  })
  @IsOptional()
  @IsIn(["name", "status", "triggerType", "createdAt", "updatedAt"])
  sortBy?: string = "createdAt"

  @ApiPropertyOptional({ enum: ["asc", "desc"], default: "desc", description: "Sort order" })
  @IsOptional()
  @IsIn(["asc", "desc"])
  sortOrder?: "asc" | "desc" = "desc"
}
