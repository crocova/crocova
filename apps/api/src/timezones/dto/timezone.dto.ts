import { ApiProperty } from "@nestjs/swagger"
import { Expose } from "class-transformer"

export class TimezoneDto {
  @ApiProperty({ description: "Timezone ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "IANA timezone code", example: "America/New_York" })
  @Expose()
  code: string

  @ApiProperty({ description: "Human-readable label", example: "New York" })
  @Expose()
  label: string

  @ApiProperty({ description: "UTC offset", example: "-05:00" })
  @Expose()
  utcOffset: string

  @ApiProperty({ description: "Region for grouping", example: "America" })
  @Expose()
  region: string
}

export class TimezoneGroupDto {
  @ApiProperty({ description: "Region name" })
  @Expose()
  region: string

  @ApiProperty({ description: "Timezones in this region", type: [TimezoneDto] })
  @Expose()
  timezones: TimezoneDto[]
}
