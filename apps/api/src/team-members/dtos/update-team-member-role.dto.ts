import { ApiProperty } from "@nestjs/swagger"
import { IsEnum } from "class-validator"
import { TeamRole } from "@prisma/client"

export class UpdateTeamMemberRoleDto {
  @ApiProperty({
    enum: TeamRole,
    description: "New role to assign to the member",
  })
  @IsEnum(TeamRole, { message: "Invalid team role" })
  role: TeamRole
}
