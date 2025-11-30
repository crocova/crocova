import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { UserRole } from "@prisma/client"
import { IsDateString, IsEmail, IsEnum, IsOptional } from "class-validator"

export class CreateInvitationDto {
  @ApiProperty({ example: "user@example.com", description: "Email address to invite" })
  @IsEmail({}, { message: "Invalid email format" })
  email: string

  @ApiPropertyOptional({
    enum: UserRole,
    default: UserRole.USER,
    description: "Role to assign to the invited user",
  })
  @IsOptional()
  @IsEnum(UserRole, { message: "Invalid user role" })
  role?: UserRole

  @ApiPropertyOptional({ description: "Custom expiration date" })
  @IsOptional()
  @IsDateString({}, { message: "Invalid date format" })
  expiresAt?: string
}
