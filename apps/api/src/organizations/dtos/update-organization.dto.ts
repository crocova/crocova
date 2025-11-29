import { ApiPropertyOptional } from "@nestjs/swagger"
import { IsString, IsOptional, IsUrl, IsEmail, MaxLength, IsObject } from "class-validator"

export class UpdateOrganizationDto {
  @ApiPropertyOptional({ example: "Acme Inc", description: "Organization name" })
  @IsOptional()
  @IsString({ message: "Name must be a string" })
  @MaxLength(100, { message: "Name must be at most 100 characters" })
  name?: string

  @ApiPropertyOptional({ description: "Organization description" })
  @IsOptional()
  @IsString({ message: "Description must be a string" })
  @MaxLength(500, { message: "Description must be at most 500 characters" })
  description?: string

  @ApiPropertyOptional({ example: "https://acme.com", description: "Organization website" })
  @IsOptional()
  @IsUrl({}, { message: "Invalid website URL format" })
  website?: string

  @ApiPropertyOptional({ example: "billing@acme.com", description: "Billing email address" })
  @IsOptional()
  @IsEmail({}, { message: "Invalid billing email format" })
  billingEmail?: string

  @ApiPropertyOptional({ description: "Organization settings" })
  @IsOptional()
  @IsObject({ message: "Settings must be an object" })
  settings?: Record<string, unknown>
}
