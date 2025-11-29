import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose, Exclude } from "class-transformer"
import { AuthEventAction } from "@prisma/client"

export class AuthEventDto {
  @ApiProperty({ description: "Event ID" })
  @Expose()
  id: number

  @ApiProperty({ enum: AuthEventAction, description: "Event action type" })
  @Expose()
  action: AuthEventAction

  @ApiPropertyOptional({ description: "User ID associated with the event" })
  @Expose()
  userId: string | null

  @ApiPropertyOptional({ description: "Email associated with the event" })
  @Expose()
  email: string | null

  @ApiPropertyOptional({ description: "IP address of the request" })
  @Expose()
  ipAddress: string | null

  @ApiPropertyOptional({ description: "User agent of the request" })
  @Expose()
  userAgent: string | null

  @ApiPropertyOptional({ description: "Additional metadata" })
  @Expose()
  metadata: Record<string, unknown> | null

  @ApiProperty({ description: "Event creation timestamp" })
  @Expose()
  createdAt: Date

  @Exclude()
  user_id?: string | null

  @Exclude()
  ip_address?: string | null

  @Exclude()
  user_agent?: string | null

  @Exclude()
  created_at?: Date
}
