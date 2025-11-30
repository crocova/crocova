import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator"

export class AddMemberDto {
  @ApiProperty({ description: "User ID to add as member" })
  @IsString({ message: "User ID must be a string" })
  @IsNotEmpty({ message: "User ID is required" })
  userId: string

  @ApiPropertyOptional({
    enum: OrganizationRole,
    default: OrganizationRole.MEMBER,
    description: "Role to assign to the new member",
  })
  @IsOptional()
  @IsEnum(OrganizationRole, { message: "Invalid organization role" })
  role?: OrganizationRole
}
