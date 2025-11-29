import { ApiProperty } from "@nestjs/swagger"
import { IsEnum } from "class-validator"
import { OrganizationRole } from "@prisma/client"

export class UpdateMemberRoleDto {
  @ApiProperty({
    enum: OrganizationRole,
    description: "New role to assign to the member",
  })
  @IsEnum(OrganizationRole, { message: "Invalid organization role" })
  role: OrganizationRole
}
