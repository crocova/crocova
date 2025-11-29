import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsOptional, IsInt, Min, Max, IsString, IsIn } from "class-validator"
import { Type } from "class-transformer"

export class PaginationQueryDto {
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

  @ApiPropertyOptional({ description: "Field to sort by" })
  @IsOptional()
  @IsString()
  sortBy?: string

  @ApiPropertyOptional({ enum: ["asc", "desc"], default: "desc", description: "Sort order" })
  @IsOptional()
  @IsIn(["asc", "desc"])
  sortOrder?: "asc" | "desc" = "desc"
}

export class PaginationMetaDto {
  @ApiProperty({ description: "Current page number" })
  page: number

  @ApiProperty({ description: "Items per page" })
  limit: number

  @ApiProperty({ description: "Total number of items" })
  total: number

  @ApiProperty({ description: "Total number of pages" })
  totalPages: number

  @ApiProperty({ description: "Whether there is a next page" })
  hasNextPage: boolean

  @ApiProperty({ description: "Whether there is a previous page" })
  hasPreviousPage: boolean
}

export class PaginatedResponseDto<T> {
  data: T[]

  @ApiProperty({ type: PaginationMetaDto })
  meta: PaginationMetaDto

  static create<T>(data: T[], total: number, page: number, limit: number): PaginatedResponseDto<T> {
    const totalPages = Math.ceil(total / limit)
    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    }
  }
}
