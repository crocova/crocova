import { ApiProperty } from "@nestjs/swagger"
import { IsUUID } from "class-validator"

export class UpdateMemberRoleDto {
  @ApiProperty({
    description: "ID of the custom role to assign to the member",
    example: "01234567-89ab-cdef-0123-456789abcdef",
  })
  @IsUUID("all", { message: "customRoleId must be a valid UUID" })
  customRoleId: string
}
