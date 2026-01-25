import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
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

export class CreateRolePermissionDto {
  @ApiProperty({ enum: PermissionAction, description: "Permission action" })
  @IsEnum(PermissionAction)
  action: PermissionAction

  @ApiProperty({ enum: PermissionResource, description: "Permission resource" })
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

export class CreateRoleDto {
  @ApiProperty({ description: "Role name", minLength: 1, maxLength: 100 })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string

  @ApiPropertyOptional({ description: "Role description", maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string

  @ApiPropertyOptional({
    description: "Whether this role is assigned to new members by default",
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean

  @ApiPropertyOptional({ description: "UI badge color (hex color code)", example: "#3B82F6" })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  color?: string

  @ApiPropertyOptional({
    description: "Permissions to assign to this role",
    type: [CreateRolePermissionDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRolePermissionDto)
  permissions?: CreateRolePermissionDto[]
}
