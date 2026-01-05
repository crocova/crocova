import { ApiPropertyOptional } from "@nestjs/swagger"
import { PoolSelectionMode } from "@prisma/client"
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from "class-validator"

export class UpdateInterviewerPoolDto {
  @ApiPropertyOptional({ example: "Technical Interviewers", description: "Pool name" })
  @IsOptional()
  @IsString({ message: "Name must be a string" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(100, { message: "Name must be at most 100 characters" })
  name?: string

  @ApiPropertyOptional({ description: "Pool description" })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MaxLength(500, { message: "Description must be at most 500 characters" })
  description?: string

  @ApiPropertyOptional({
    enum: PoolSelectionMode,
    description: "Selection mode for assigning interviewers",
  })
  @IsOptional()
  @IsEnum(PoolSelectionMode, { message: "Invalid selection mode" })
  selectionMode?: PoolSelectionMode
}
