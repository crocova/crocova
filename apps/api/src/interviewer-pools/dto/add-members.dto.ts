import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsArray, IsInt, IsOptional, IsString, Max, Min } from "class-validator"

export class AddPoolMemberDto {
  @ApiProperty({ description: "User ID to add as pool member" })
  @IsString()
  userId: string

  @ApiPropertyOptional({ description: "Max interviews per day", default: 4 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  maxInterviewsPerDay?: number

  @ApiPropertyOptional({ description: "Max interviews per week", default: 15 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  maxInterviewsPerWeek?: number
}

export class AddPoolMembersDto {
  @ApiProperty({ type: [AddPoolMemberDto], description: "Members to add to the pool" })
  @IsArray()
  members: AddPoolMemberDto[]
}
