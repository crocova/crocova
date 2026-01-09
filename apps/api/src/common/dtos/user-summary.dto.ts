import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose } from "class-transformer"

export class UserSummaryDto {
  @ApiProperty({ description: "User unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "User display name", nullable: true })
  @Expose()
  name: string | null

  @ApiProperty({ description: "User email address" })
  @Expose()
  email: string

  @ApiPropertyOptional({ description: "User avatar URL", nullable: true })
  @Expose()
  image: string | null

  @ApiPropertyOptional({ description: "User timezone IANA code", nullable: true })
  @Expose()
  timezone?: string | null
}
