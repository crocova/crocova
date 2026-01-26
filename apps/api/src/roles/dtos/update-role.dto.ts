import { ApiPropertyOptional } from "@nestjs/swagger"
import { PermissionResource } from "@prisma/client"
import { Type } from "class-transformer"
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator"

import { PermissionLevel } from "../../permissions/services/permission-level-mapper.service"

/**
 * Simplified resource permission DTO for updates.
 */
export class UpdateResourcePermissionDto {
  @ApiPropertyOptional({
    enum: PermissionResource,
    description: "The resource to set permission for",
  })
  @IsEnum(PermissionResource)
  resource: PermissionResource

  @ApiPropertyOptional({
    enum: PermissionLevel,
    description: "Permission level: NONE (no access), VIEWER (read-only), MANAGER (full access)",
  })
  @IsEnum(PermissionLevel)
  level: PermissionLevel
}

export class UpdateRoleDto {
  @ApiPropertyOptional({ description: "Role name", minLength: 1, maxLength: 100 })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string

  @ApiPropertyOptional({ description: "Role description", maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string

  @ApiPropertyOptional({ description: "UI badge color (hex color code)", example: "#3B82F6" })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  color?: string
}

export class UpdateRolePermissionsDto {
  /**
   * Simplified resource permissions using the Viewer/Manager model.
   */
  @ApiPropertyOptional({
    description: "Simplified permissions using the Viewer/Manager model",
    type: [UpdateResourcePermissionDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateResourcePermissionDto)
  resourcePermissions?: UpdateResourcePermissionDto[]
}
