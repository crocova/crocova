import { ApiPropertyOptional } from "@nestjs/swagger"
import { EmailTemplateCategory, EmailTemplateStatus } from "@prisma/client"
import { Type } from "class-transformer"
import { IsEnum, IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator"

export class EmailTemplateQueryDto {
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

  @ApiPropertyOptional({ description: "Search query for name or subject" })
  @IsOptional()
  @IsString()
  search?: string

  @ApiPropertyOptional({ enum: EmailTemplateStatus, description: "Filter by status" })
  @IsOptional()
  @IsEnum(EmailTemplateStatus, { message: "Invalid template status" })
  status?: EmailTemplateStatus

  @ApiPropertyOptional({ enum: EmailTemplateCategory, description: "Filter by category" })
  @IsOptional()
  @IsEnum(EmailTemplateCategory, { message: "Invalid template category" })
  category?: EmailTemplateCategory

  @ApiPropertyOptional({
    description: "Field to sort by",
    enum: [
      "name",
      "subject",
      "category",
      "status",
      "createdAt",
      "updatedAt",
      "lastSentAt",
      "usageCount",
    ],
    default: "createdAt",
  })
  @IsOptional()
  @IsIn([
    "name",
    "subject",
    "category",
    "status",
    "createdAt",
    "updatedAt",
    "lastSentAt",
    "usageCount",
  ])
  sortBy?: string = "createdAt"

  @ApiPropertyOptional({ enum: ["asc", "desc"], default: "desc", description: "Sort order" })
  @IsOptional()
  @IsIn(["asc", "desc"])
  sortOrder?: "asc" | "desc" = "desc"
}
