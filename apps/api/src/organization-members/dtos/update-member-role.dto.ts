import { ApiProperty } from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"
import { IsEnum } from "class-validator"

export class UpdateMemberRoleDto {
  @ApiProperty({
    enum: OrganizationRole,
    description: "New role to assign to the member",
  })
  @IsEnum(OrganizationRole, { message: "Invalid organization role" })
  role: OrganizationRole
}
