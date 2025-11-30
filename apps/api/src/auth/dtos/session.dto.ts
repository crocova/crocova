import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Expose, Type } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"

export class SessionDto {
  @ApiProperty({ description: "Session ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Session token" })
  @Expose()
  sessionToken: string

  @ApiProperty({ description: "User ID" })
  @Expose()
  userId: string

  @ApiProperty({ description: "Session expiration date" })
  @Expose()
  expires: Date
}

export class SessionWithUserDto extends SessionDto {
  @ApiPropertyOptional({ type: UserSummaryDto, description: "User details" })
  @Expose()
  @Type(() => UserSummaryDto)
  user?: UserSummaryDto
}
