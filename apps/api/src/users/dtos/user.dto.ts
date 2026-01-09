import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { UserRole, UserStatus } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { TimezoneDto } from "../../timezones/dto/timezone.dto"

export class UserDto {
  @ApiProperty({ description: "User unique identifier" })
  @Expose()
  id: string

  @ApiProperty({ description: "User email address" })
  @Expose()
  email: string

  @ApiPropertyOptional({ description: "User display name", nullable: true })
  @Expose()
  name: string | null

  @ApiPropertyOptional({ description: "User avatar URL", nullable: true })
  @Expose()
  image: string | null

  @ApiProperty({ enum: UserRole, description: "User role in the system" })
  @Expose()
  role: UserRole

  @ApiProperty({ enum: UserStatus, description: "User account status" })
  @Expose()
  status: UserStatus

  @ApiPropertyOptional({ description: "Current organization ID", nullable: true })
  @Expose()
  currentOrganizationId: string | null

  @ApiPropertyOptional({ description: "Email verification date", nullable: true })
  @Expose()
  emailVerified: Date | null

  @ApiProperty({ description: "Account creation date" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Last update date" })
  @Expose()
  updatedAt: Date

  @ApiPropertyOptional({ description: "Last login date", nullable: true })
  @Expose()
  lastLoginAt: Date | null

  @ApiProperty({ description: "Timezone ID" })
  @Expose()
  timezoneId: string

  @ApiProperty({ description: "User timezone", type: () => TimezoneDto })
  @Expose()
  @Type(() => TimezoneDto)
  timezone: TimezoneDto
}
