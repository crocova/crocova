import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { PermissionResource } from "@prisma/client"
import { Expose, Type } from "class-transformer"

import { PermissionLevel } from "../../permissions/services/permission-level-mapper.service"

/**
 * Simplified resource permission response DTO for the Viewer/Manager model.
 */
export class ResourcePermissionResponseDto {
  @ApiProperty({ enum: PermissionResource, description: "The resource" })
  @Expose()
  resource: PermissionResource

  @ApiProperty({
    enum: PermissionLevel,
    description: "Permission level: NONE, VIEWER, or MANAGER",
  })
  @Expose()
  level: PermissionLevel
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
  @ApiProperty({
    type: [ResourcePermissionResponseDto],
    description: "Simplified permissions using the Viewer/Manager model",
  })
  @Expose()
  @Type(() => ResourcePermissionResponseDto)
  resourcePermissions: ResourcePermissionResponseDto[]
}

export class RoleWithMemberCountDto extends RoleDto {
  @ApiProperty({ description: "Number of members assigned to this role" })
  @Expose()
  memberCount: number
}
