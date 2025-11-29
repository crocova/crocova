import { ApiProperty } from "@nestjs/swagger"
import { Expose } from "class-transformer"

export class AdminStatsDto {
  @ApiProperty({ description: "Total number of organizations" })
  @Expose()
  totalOrganizations: number

  @ApiProperty({ description: "Total number of users" })
  @Expose()
  totalUsers: number

  @ApiProperty({ description: "Total number of active users" })
  @Expose()
  totalActiveUsers: number
}
