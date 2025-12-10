import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Exclude, Expose } from "class-transformer"

export class AccountDto {
  @ApiProperty({ description: "Account unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "User ID this account belongs to" })
  @Expose()
  userId: string

  @ApiProperty({ description: "Account type (e.g., oauth)" })
  @Expose()
  type: string

  @ApiProperty({ description: "OAuth provider name (e.g., google)" })
  @Expose()
  provider: string

  @ApiProperty({ description: "Provider-specific account ID" })
  @Expose()
  providerAccountId: string

  @ApiPropertyOptional({ description: "OAuth access token (internal use only)", nullable: true })
  @Expose()
  accessToken: string | null

  @ApiPropertyOptional({ description: "OAuth refresh token (internal use only)", nullable: true })
  @Expose()
  refreshToken: string | null

  @ApiPropertyOptional({ description: "Token expiration timestamp", nullable: true })
  @Expose()
  expiresAt: number | null

  @ApiPropertyOptional({ description: "Token type", nullable: true })
  @Expose()
  tokenType: string | null

  @ApiPropertyOptional({ description: "OAuth scope", nullable: true })
  @Expose()
  scope: string | null

  @ApiProperty({ description: "Account creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date
}

// Safe DTO for API responses - excludes sensitive token data
export class AccountPublicDto {
  @ApiProperty({ description: "Account unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "User ID this account belongs to" })
  @Expose()
  userId: string

  @ApiProperty({ description: "Account type (e.g., oauth)" })
  @Expose()
  type: string

  @ApiProperty({ description: "OAuth provider name (e.g., google)" })
  @Expose()
  provider: string

  @ApiProperty({ description: "Provider-specific account ID" })
  @Expose()
  providerAccountId: string

  @ApiProperty({ description: "Email address associated with this account" })
  @Expose()
  email: string

  @ApiPropertyOptional({ description: "User name for display", nullable: true })
  @Expose()
  userName: string | null

  @ApiPropertyOptional({ description: "User avatar image URL", nullable: true })
  @Expose()
  image: string | null

  @ApiPropertyOptional({ description: "OAuth scope", nullable: true })
  @Expose()
  scope: string | null

  @ApiProperty({ description: "Whether the account has valid tokens" })
  @Expose()
  hasValidTokens: boolean

  @ApiProperty({ description: "Account creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date

  // Exclude sensitive fields
  @Exclude()
  accessToken?: string | null

  @Exclude()
  refreshToken?: string | null

  @Exclude()
  expiresAt?: number | null

  @Exclude()
  tokenType?: string | null
}
