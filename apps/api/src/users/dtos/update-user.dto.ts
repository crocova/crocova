import { ApiPropertyOptional } from "@nestjs/swagger"
import { UserRole, UserStatus } from "@prisma/client"
import { IsEnum, IsOptional, IsString, IsUrl, MinLength } from "class-validator"

export class UpdateUserDto {
  @ApiPropertyOptional({ example: "John Doe", description: "User display name" })
  @IsOptional()
  @IsString()
  @MinLength(1, { message: "Name cannot be empty" })
  name?: string

  @ApiPropertyOptional({
    example: "https://example.com/avatar.jpg",
    description: "Profile image URL",
  })
  @IsOptional()
  @IsString()
  @IsUrl({}, { message: "Invalid image URL" })
  image?: string

  @ApiPropertyOptional({
    enum: UserRole,
    description: "User role in the system (admin only)",
  })
  @IsOptional()
  @IsEnum(UserRole, { message: "Invalid user role" })
  role?: UserRole

  @ApiPropertyOptional({
    enum: UserStatus,
    description: "User account status (admin only)",
  })
  @IsOptional()
  @IsEnum(UserStatus, { message: "Invalid user status" })
  status?: UserStatus
}

export class UpdateUserProfileDto {
  @ApiPropertyOptional({ example: "John Doe", description: "User display name" })
  @IsOptional()
  @IsString()
  @MinLength(1, { message: "Name cannot be empty" })
  name?: string

  @ApiPropertyOptional({
    example: "https://example.com/avatar.jpg",
    description: "Profile image URL",
  })
  @IsOptional()
  @IsString()
  @IsUrl({}, { message: "Invalid image URL" })
  image?: string
}
