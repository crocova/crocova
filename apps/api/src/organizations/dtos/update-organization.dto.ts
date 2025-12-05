import { ApiPropertyOptional } from "@nestjs/swagger"
import {
  IsEmail,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from "class-validator"

const SUPPORTED_LOCALES = ["en", "es", "pt-BR"] as const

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

  @ApiPropertyOptional({ example: 1, description: "Country ID for the organization" })
  @IsOptional()
  @IsInt({ message: "Country ID must be an integer" })
  countryId?: number | null

  @ApiPropertyOptional({
    example: "en",
    description: "Default locale for the organization",
    enum: SUPPORTED_LOCALES,
  })
  @IsOptional()
  @IsString({ message: "Default locale must be a string" })
  @IsIn(SUPPORTED_LOCALES, { message: "Default locale must be one of: en, es, pt-BR" })
  defaultLocale?: string
}
