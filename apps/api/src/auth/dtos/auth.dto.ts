import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose, Type } from "class-transformer"

export class AuthTokensDto {
  @ApiProperty({ description: "JWT access token" })
  @Expose()
  accessToken: string

  @ApiProperty({ description: "JWT refresh token" })
  @Expose()
  refreshToken: string
}

export class UserProfileDto {
  @ApiProperty({ description: "User ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "User email" })
  @Expose()
  email: string

  @ApiPropertyOptional({ description: "User name" })
  @Expose()
  name: string | null

  @ApiProperty({ description: "User role" })
  @Expose()
  role: string

  @ApiProperty({ description: "User status" })
  @Expose()
  status: string

  @ApiPropertyOptional({ description: "User profile image URL" })
  @Expose()
  image: string | null
}

export class AuthLoginResponseDto extends AuthTokensDto {
  @ApiProperty({ type: UserProfileDto, description: "User profile" })
  @Expose()
  @Type(() => UserProfileDto)
  user: UserProfileDto
}

export class SessionUserResponseDto {
  @ApiProperty({ type: UserProfileDto, description: "User profile" })
  @Expose()
  @Type(() => UserProfileDto)
  user: UserProfileDto
}

export class LogoutResponseDto {
  @ApiProperty({ description: "Logout message" })
  @Expose()
  message: string
}

export class ValidateInvitationResponseDto {
  @ApiProperty({ description: "Whether the invitation is valid" })
  @Expose()
  isValid: boolean
}
