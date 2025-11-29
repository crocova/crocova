import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsEmail, IsOptional, IsEnum, IsString, MaxLength } from "class-validator"
import { OrganizationRole } from "@prisma/client"

export class CreateOrganizationInvitationDto {
  @ApiProperty({ example: "user@example.com", description: "Email address to invite" })
  @IsEmail({}, { message: "Invalid email format" })
  email: string

  @ApiPropertyOptional({
    enum: OrganizationRole,
    default: OrganizationRole.MEMBER,
    description: "Role to assign to the invited user",
  })
  @IsOptional()
  @IsEnum(OrganizationRole, { message: "Invalid organization role" })
  role?: OrganizationRole

  @ApiPropertyOptional({ description: "Optional personal message with the invitation" })
  @IsOptional()
  @IsString({ message: "Message must be a string" })
  @MaxLength(500, { message: "Message must be at most 500 characters" })
  message?: string
}
