import { ApiPropertyOptional } from "@nestjs/swagger"
import { PermissionAction, PermissionResource } from "@prisma/client"
import { Type } from "class-transformer"
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator"

export class UpdateRolePermissionDto {
  @ApiPropertyOptional({ enum: PermissionAction, description: "Permission action" })
  @IsEnum(PermissionAction)
  action: PermissionAction

  @ApiPropertyOptional({ enum: PermissionResource, description: "Permission resource" })
  @IsEnum(PermissionResource)
  resource: PermissionResource

  @ApiPropertyOptional({ description: "CASL conditions for the permission" })
  @IsOptional()
  @IsObject()
  conditions?: Record<string, unknown>

  @ApiPropertyOptional({ description: "Field-level restrictions", type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fields?: string[]

  @ApiPropertyOptional({ description: "Whether this is an inverted (cannot) rule", default: false })
  @IsOptional()
  @IsBoolean()
  inverted?: boolean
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

  @ApiPropertyOptional({ description: "Whether this role is assigned to new members by default" })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean

  @ApiPropertyOptional({ description: "UI badge color (hex color code)", example: "#3B82F6" })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  color?: string
}

export class UpdateRolePermissionsDto {
  @ApiPropertyOptional({
    description: "Permissions to assign to this role",
    type: [UpdateRolePermissionDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateRolePermissionDto)
  permissions: UpdateRolePermissionDto[]
}
