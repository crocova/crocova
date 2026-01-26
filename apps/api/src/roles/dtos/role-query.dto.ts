import { ApiPropertyOptional } from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator"

export class RoleQueryDto {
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

  @ApiPropertyOptional({
    description: "Field to sort by",
    enum: ["name", "memberCount", "createdAt", "isSystem"],
    default: "createdAt",
  })
  @IsOptional()
  @IsIn(["name", "memberCount", "createdAt", "isSystem"])
  sortBy?: string = "createdAt"

  @ApiPropertyOptional({ enum: ["asc", "desc"], default: "desc", description: "Sort order" })
  @IsOptional()
  @IsIn(["asc", "desc"])
  sortOrder?: "asc" | "desc" = "desc"
}
