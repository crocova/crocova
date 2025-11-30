import { ApiProperty } from "@nestjs/swagger"
import { TeamRole } from "@prisma/client"
import { IsEnum } from "class-validator"

export class UpdateTeamMemberRoleDto {
  @ApiProperty({
    enum: TeamRole,
    description: "New role to assign to the member",
  })
  @IsEnum(TeamRole, { message: "Invalid team role" })
  role: TeamRole
}
