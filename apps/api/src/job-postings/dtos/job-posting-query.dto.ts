import { ApiPropertyOptional } from "@nestjs/swagger"
import { JobPostingStatus } from "@prisma/client"
import { Type } from "class-transformer"
import { IsEnum, IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator"

export class JobPostingQueryDto {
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

  @ApiPropertyOptional({ description: "Search query for title or description" })
  @IsOptional()
  @IsString()
  search?: string

  @ApiPropertyOptional({ enum: JobPostingStatus, description: "Filter by status" })
  @IsOptional()
  @IsEnum(JobPostingStatus, { message: "Invalid job posting status" })
  status?: JobPostingStatus

  @ApiPropertyOptional({ description: "Filter by department ID" })
  @IsOptional()
  @IsString()
  departmentId?: string

  @ApiPropertyOptional({
    description: "Field to sort by",
    enum: [
      "title",
      "status",
      "createdAt",
      "updatedAt",
      "department",
      "locations",
      "applications",
      "journey",
    ],
    default: "createdAt",
  })
  @IsOptional()
  @IsIn([
    "title",
    "status",
    "createdAt",
    "updatedAt",
    "department",
    "locations",
    "applications",
    "journey",
  ])
  sortBy?: string = "createdAt"

  @ApiPropertyOptional({ enum: ["asc", "desc"], default: "desc", description: "Sort order" })
  @IsOptional()
  @IsIn(["asc", "desc"])
  sortOrder?: "asc" | "desc" = "desc"
}
