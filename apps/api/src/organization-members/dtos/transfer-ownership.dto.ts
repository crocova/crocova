import { ApiProperty } from "@nestjs/swagger"
import { IsUUID } from "class-validator"

export class TransferOwnershipDto {
  @ApiProperty({
    description: "ID of the user to transfer ownership to",
    example: "01234567-89ab-cdef-0123-456789abcdef",
  })
  @IsUUID("all", { message: "newOwnerId must be a valid UUID" })
  newOwnerId: string
}
