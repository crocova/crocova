import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose } from "class-transformer"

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
