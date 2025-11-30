import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { OrganizationStatus } from "@prisma/client"
import { Expose, Type } from "class-transformer"
import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator"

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
