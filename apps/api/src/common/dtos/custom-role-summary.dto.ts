import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose } from "class-transformer"

/**
 * Shared DTO for custom role summaries used across organization members and invitations.
 */
export class CustomRoleSummaryDto {
  @ApiProperty({ description: "Role ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Role name" })
  @Expose()
  name: string

  @ApiPropertyOptional({ description: "Role description", nullable: true })
  @Expose()
  description: string | null

  @ApiPropertyOptional({ description: "UI badge color (hex)", nullable: true })
  @Expose()
  color: string | null
}
