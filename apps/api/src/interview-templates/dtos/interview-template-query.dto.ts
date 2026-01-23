import { ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator"

export class InterviewTemplateQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1, description: "Page number" })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100, description: "Items per page" })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number

  @ApiPropertyOptional({ description: "Search query for name or description" })
  @IsOptional()
  @IsString()
  search?: string

  @ApiPropertyOptional({
    description: "Field to sort by",
    enum: ["name", "format", "duration", "createdAt", "updatedAt"],
    default: "createdAt",
  })
  @IsOptional()
  @IsIn(["name", "format", "duration", "createdAt", "updatedAt"])
  sortBy?: string

  @ApiPropertyOptional({ enum: ["asc", "desc"], default: "desc", description: "Sort order" })
  @IsOptional()
  @IsIn(["asc", "desc"])
  sortOrder?: "asc" | "desc"
}
