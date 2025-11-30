import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsEmail, IsOptional, IsString, IsUrl, MaxLength, MinLength } from "class-validator"

export class CreateOrganizationDto {
  @ApiProperty({ example: "Acme Inc", description: "Organization name" })
  @IsString({ message: "Name must be a string" })
  @MinLength(2, { message: "Name must be at least 2 characters" })
  @MaxLength(100, { message: "Name must be at most 100 characters" })
  name: string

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
}
