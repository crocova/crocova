import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { IsString, IsOptional, IsEnum, IsNotEmpty } from "class-validator"
import { TeamRole } from "@prisma/client"

export class AddTeamMemberDto {
  @ApiProperty({ description: "User ID to add as member" })
  @IsString({ message: "User ID must be a string" })
  @IsNotEmpty({ message: "User ID is required" })
  userId: string

  @ApiPropertyOptional({
    enum: TeamRole,
    default: TeamRole.MEMBER,
    description: "Role to assign to the new member",
  })
  @IsOptional()
  @IsEnum(TeamRole, { message: "Invalid team role" })
  role?: TeamRole
}
