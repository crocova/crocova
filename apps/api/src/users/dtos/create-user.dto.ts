import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsEmail, IsString, IsOptional, IsEnum, MinLength, IsUrl } from "class-validator"
import { UserRole, UserStatus } from "@prisma/client"

export class CreateUserDto {
  @ApiProperty({ example: "user@example.com", description: "User email address" })
  @IsEmail({}, { message: "Invalid email format" })
  email: string

  @ApiProperty({ example: "John Doe", description: "User display name" })
  @IsString()
  @MinLength(1, { message: "Name is required" })
  name: string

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
    default: UserRole.USER,
    description: "User role in the system",
  })
  @IsOptional()
  @IsEnum(UserRole, { message: "Invalid user role" })
  role?: UserRole

  @ApiPropertyOptional({
    enum: UserStatus,
    default: UserStatus.PENDING,
    description: "User account status",
  })
  @IsOptional()
  @IsEnum(UserStatus, { message: "Invalid user status" })
  status?: UserStatus
}

export class CreateAccountDto {
  @ApiProperty({ example: "google", description: "OAuth provider name" })
  @IsString()
  provider: string

  @ApiProperty({ description: "Provider-specific account ID" })
  @IsString()
  providerAccountId: string

  @ApiProperty({ example: "oauth", description: "Account type" })
  @IsString()
  type: string
}

export class CreateUserWithAccountDto extends CreateUserDto {
  @ApiProperty({ description: "OAuth account information" })
  account: CreateAccountDto
}
