import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { OrganizationStatus } from "@prisma/client"
import { Expose, Type } from "class-transformer"
import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString } from "class-validator"

import { SUPPORTED_LOCALES } from "../../organizations/constants"

export class CreateOrganizationWithOwnerDto {
  @ApiProperty({ description: "Organization name" })
  @IsString({ message: "Organization name must be a string" })
  @IsNotEmpty({ message: "Organization name is required" })
  organizationName: string

  @ApiProperty({ description: "Email of the organization owner" })
  @IsEmail({}, { message: "Invalid email format" })
  @IsNotEmpty({ message: "Owner email is required" })
  ownerEmail: string

  @ApiPropertyOptional({ description: "Name of the organization owner" })
  @IsOptional()
  @IsString({ message: "Owner name must be a string" })
  ownerName?: string

  @ApiProperty({ example: "01234567-89ab-7cde-f012-3456789abcde", description: "Country ID" })
  @IsNotEmpty({ message: "Country is required" })
  @IsString({ message: "Country ID must be a string" })
  countryId: string

  @ApiProperty({ description: "Default locale for the organization" })
  @IsNotEmpty({ message: "Default language is required" })
  @IsString({ message: "Default locale must be a string" })
  @IsIn(SUPPORTED_LOCALES, { message: "Default locale must be one of: en, es, pt-BR" })
  defaultLocale: string
}

export class CreatedOrganizationSummaryDto {
  @ApiProperty({ description: "Organization ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization name" })
  @Expose()
  name: string

  @ApiProperty({ description: "Organization slug" })
  @Expose()
  slug: string

  @ApiProperty({ enum: OrganizationStatus, description: "Organization status" })
  @Expose()
  status: OrganizationStatus

  @ApiProperty({ description: "Creation date" })
  @Expose()
  createdAt: Date
}

export class CreatedOwnerSummaryDto {
  @ApiProperty({ description: "Owner ID" })
  @Expose()
  id: string

  @ApiPropertyOptional({ description: "Owner name" })
  @Expose()
  name: string | null

  @ApiProperty({ description: "Owner email" })
  @Expose()
  email: string
}

export class CreateOrganizationWithOwnerResponseDto {
  @ApiProperty({ type: CreatedOrganizationSummaryDto, description: "Created organization" })
  @Expose()
  @Type(() => CreatedOrganizationSummaryDto)
  organization: CreatedOrganizationSummaryDto

  @ApiProperty({ type: CreatedOwnerSummaryDto, description: "Organization owner" })
  @Expose()
  @Type(() => CreatedOwnerSummaryDto)
  owner: CreatedOwnerSummaryDto
}
