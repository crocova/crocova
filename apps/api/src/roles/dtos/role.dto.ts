import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { PermissionAction, PermissionResource } from "@prisma/client"
import { Expose, Type } from "class-transformer"

export class RolePermissionDto {
  @ApiProperty({ description: "Permission ID" })
  @Expose()
  id: string

  @ApiProperty({ enum: PermissionAction, description: "Permission action" })
  @Expose()
  action: PermissionAction

  @ApiProperty({ enum: PermissionResource, description: "Permission resource" })
  @Expose()
  resource: PermissionResource

  @ApiPropertyOptional({ description: "CASL conditions for the permission" })
  @Expose()
  conditions: Record<string, unknown> | null

  @ApiProperty({ description: "Field-level restrictions", type: [String] })
  @Expose()
  fields: string[]

  @ApiProperty({ description: "Whether this is an inverted (cannot) rule" })
  @Expose()
  inverted: boolean
}

export class RoleDto {
  @ApiProperty({ description: "Role ID" })
  @Expose()
  id: string

  @ApiProperty({ description: "Organization ID" })
  @Expose()
  organizationId: string

  @ApiProperty({ description: "Role name" })
  @Expose()
  name: string

  @ApiPropertyOptional({ description: "Role description" })
  @Expose()
  description: string | null

  @ApiProperty({ description: "Whether this is a system-defined role" })
  @Expose()
  isSystem: boolean

  @ApiProperty({ description: "Whether this role is assigned to new members by default" })
  @Expose()
  isDefault: boolean

  @ApiPropertyOptional({ description: "UI badge color" })
  @Expose()
  color: string | null

  @ApiProperty({ description: "Date role was created" })
  @Expose()
  createdAt: Date

  @ApiProperty({ description: "Date role was last updated" })
  @Expose()
  updatedAt: Date
}

export class RoleWithPermissionsDto extends RoleDto {
  @ApiProperty({ type: [RolePermissionDto], description: "Permissions assigned to this role" })
  @Expose()
  @Type(() => RolePermissionDto)
  permissions: RolePermissionDto[]
}

export class RoleWithMemberCountDto extends RoleDto {
  @ApiProperty({ description: "Number of members assigned to this role" })
  @Expose()
  memberCount: number
}
