import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Request,
  UseGuards,
} from "@nestjs/common"
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiProperty,
  ApiPropertyOptional,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"
import { Type } from "class-transformer"
import { IsBoolean, IsDate, IsEnum, IsObject, IsOptional, IsString } from "class-validator"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import {
  PermissionsService,
  UserPermissionDto,
} from "../../permissions/services/permissions.service"
import { PermissionAction, PermissionResource } from "../../permissions/types/permission.types"
import { UserDto } from "../../users/dtos/user.dto"

export class GrantMemberPermissionDto {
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
  @IsString({ each: true })
  fields?: string[]

  @ApiPropertyOptional({ description: "Whether this is a deny rule", default: false })
  @IsOptional()
  @IsBoolean()
  inverted?: boolean

  @ApiPropertyOptional({ description: "Reason for granting this permission" })
  @IsOptional()
  @IsString()
  reason?: string

  @ApiPropertyOptional({ description: "When this permission expires" })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  expiresAt?: Date
}

export class RevokeMemberPermissionDto {
  @ApiProperty({ enum: PermissionAction, description: "Permission action" })
  @IsEnum(PermissionAction)
  action: PermissionAction

  @ApiProperty({ enum: PermissionResource, description: "Permission resource" })
  @IsEnum(PermissionResource)
  resource: PermissionResource
}

@ApiTags("member-permissions")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/members/:memberId/permissions")
export class MemberPermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for RBAC admin UI
  @Get()
  @ApiOperation({ summary: "Get all permission overrides for a member" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "memberId", description: "Member user ID" })
  @ApiResponse({ status: 200, description: "List of permission overrides" })
  async getMemberPermissions(
    @Param("organizationId") organizationId: string,
    @Param("memberId") memberId: string,
    @Request() _req: { user: UserDto }
  ): Promise<UserPermissionDto[]> {
    return this.permissionsService.getUserPermissions(organizationId, memberId)
  }

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for RBAC admin UI
  @Post()
  @ApiOperation({ summary: "Grant a permission to a member" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "memberId", description: "Member user ID" })
  @ApiResponse({ status: 201, description: "Permission granted" })
  @ApiResponse({
    status: 403,
    description: "Insufficient permissions or cannot grant permission you don't have",
  })
  @ApiResponse({ status: 404, description: "Member not found" })
  async grantPermission(
    @Param("organizationId") organizationId: string,
    @Param("memberId") memberId: string,
    @Request() req: { user: UserDto },
    @Body() dto: GrantMemberPermissionDto
  ): Promise<UserPermissionDto> {
    return this.permissionsService.grantUserPermission(organizationId, req.user.id, {
      userId: memberId,
      action: dto.action,
      resource: dto.resource,
      conditions: dto.conditions,
      fields: dto.fields,
      inverted: dto.inverted,
      reason: dto.reason,
      expiresAt: dto.expiresAt,
    })
  }

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for RBAC admin UI
  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Revoke a permission from a member" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "memberId", description: "Member user ID" })
  @ApiResponse({ status: 204, description: "Permission revoked" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Permission not found" })
  async revokePermission(
    @Param("organizationId") organizationId: string,
    @Param("memberId") memberId: string,
    @Request() req: { user: UserDto },
    @Body() dto: RevokeMemberPermissionDto
  ): Promise<void> {
    return this.permissionsService.revokeUserPermission(organizationId, req.user.id, {
      userId: memberId,
      action: dto.action,
      resource: dto.resource,
    })
  }
}
