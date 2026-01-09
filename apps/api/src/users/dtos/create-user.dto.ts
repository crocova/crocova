import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { UserRole, UserStatus } from "@prisma/client"
import { IsEmail, IsEnum, IsOptional, IsString, IsUrl, MinLength } from "class-validator"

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

  @ApiProperty({ description: "Timezone ID" })
  @IsString()
  timezoneId: string
}
