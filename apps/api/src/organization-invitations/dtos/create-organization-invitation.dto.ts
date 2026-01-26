import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"
import { IsEmail, IsEnum, IsOptional, IsString, IsUUID, MaxLength } from "class-validator"

export class CreateOrganizationInvitationDto {
  @ApiProperty({ example: "user@example.com", description: "Email address to invite" })
  @IsEmail({}, { message: "Invalid email format" })
  email: string

  @ApiPropertyOptional({
    description: "Custom role ID to assign (preferred over legacy role enum)",
    example: "01234567-89ab-cdef-0123-456789abcdef",
  })
  @IsOptional()
  @IsUUID("all", { message: "Custom role ID must be a valid UUID" })
  customRoleId?: string

  @ApiPropertyOptional({
    enum: OrganizationRole,
    default: OrganizationRole.MEMBER,
    description: "Legacy role enum (deprecated - use customRoleId instead)",
    deprecated: true,
  })
  @IsOptional()
  @IsEnum(OrganizationRole, { message: "Invalid organization role" })
  role?: OrganizationRole

  @ApiPropertyOptional({ description: "Optional personal message with the invitation" })
  @IsOptional()
  @IsString({ message: "Message must be a string" })
  @MaxLength(500, { message: "Message must be at most 500 characters" })
  message?: string

  @ApiProperty({ description: "Timezone ID for the invited user" })
  @IsString({ message: "Timezone ID must be a string" })
  timezoneId: string
}
