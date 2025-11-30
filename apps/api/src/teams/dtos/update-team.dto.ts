import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsObject, IsOptional, IsString, MaxLength } from "class-validator"

export class UpdateTeamDto {
  @ApiPropertyOptional({ example: "Engineering", description: "Team name" })
  @IsOptional()
  @IsString({ message: "Name must be a string" })
  @MaxLength(100, { message: "Name must be at most 100 characters" })
  name?: string

  @ApiPropertyOptional({ description: "Team description" })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MaxLength(500, { message: "Description must be at most 500 characters" })
  description?: string

  @ApiPropertyOptional({ description: "Team settings" })
  @IsOptional()
  @IsObject({ message: "Settings must be an object" })
  settings?: Record<string, unknown>
}
