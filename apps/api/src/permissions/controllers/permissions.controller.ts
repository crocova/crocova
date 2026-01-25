import { Controller, Get, Param, Query, Request, UseGuards } from "@nestjs/common"
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { UserDto } from "../../users/dtos/user.dto"
import { PERMISSION_ACTIONS, PERMISSION_RESOURCES } from "../constants/default-permissions"
import { PermissionsService } from "../services/permissions.service"
import { PermissionAction, PermissionResource } from "../types/permission.types"

// ============================================================================
// Response DTOs
// ============================================================================

export class PermissionResourceDto {
  value: PermissionResource
  label: string
  description: string
}

export class PermissionActionDto {
  value: PermissionAction
  label: string
  description: string
}

export class EffectivePermissionDto {
  resource: PermissionResource
  action: PermissionAction
  allowed: boolean
  source: "role" | "custom_role" | "user_override"
}

export class PermissionMatrixDto {
  resources: Array<{ value: string; label: string }>
  actions: Array<{ value: string; label: string }>
  roles: Array<{
    id: string
    name: string
    isSystem: boolean
    permissions: Array<{
      resource: PermissionResource
      action: PermissionAction
      inverted: boolean
      conditions: Record<string, unknown> | null
    }>
  }>
}

export class PermissionEventDto {
  id: string
  action: string
  targetType: string
  targetId: string
  userId: string
  changes: Record<string, unknown> | null
  createdAt: Date
}

export class PermissionEventsResponseDto {
  events: PermissionEventDto[]
  total: number
}

@ApiTags("permissions")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/permissions")
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  // ============================================================================
  // Metadata Endpoints
  // ============================================================================

  @Get("resources")
  @ApiOperation({ summary: "List all available permission resources" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "List of permission resources",
    type: [PermissionResourceDto],
  })
  async getResources(
    @Param("organizationId") _organizationId: string,
    @Request() _req: { user: UserDto }
  ): Promise<PermissionResourceDto[]> {
    return PERMISSION_RESOURCES
  }

  @Get("actions")
  @ApiOperation({ summary: "List all available permission actions" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "List of permission actions",
    type: [PermissionActionDto],
  })
  async getActions(
    @Param("organizationId") _organizationId: string,
    @Request() _req: { user: UserDto }
  ): Promise<PermissionActionDto[]> {
    return PERMISSION_ACTIONS
  }

  // ============================================================================
  // Permission Matrix
  // ============================================================================

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for RBAC admin UI
  @Get("matrix")
  @ApiOperation({ summary: "Get the full permission matrix for the organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 200, description: "Permission matrix", type: PermissionMatrixDto })
  async getPermissionMatrix(
    @Param("organizationId") organizationId: string,
    @Request() _req: { user: UserDto }
  ): Promise<PermissionMatrixDto> {
    return this.permissionsService.getPermissionMatrix(organizationId)
  }

  // ============================================================================
  // User Effective Permissions
  // ============================================================================

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for RBAC admin UI
  @Get("effective/:userId")
  @ApiOperation({ summary: "Get effective permissions for a user (what they can actually do)" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "userId", description: "User ID to check permissions for" })
  @ApiResponse({
    status: 200,
    description: "List of effective permissions",
    type: [EffectivePermissionDto],
  })
  async getEffectivePermissions(
    @Param("organizationId") organizationId: string,
    @Param("userId") userId: string,
    @Request() _req: { user: UserDto }
  ): Promise<EffectivePermissionDto[]> {
    return this.permissionsService.getEffectivePermissions(organizationId, userId)
  }

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for RBAC admin UI
  @Get("check")
  @ApiOperation({ summary: "Check if the current user has a specific permission" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({ name: "action", enum: PermissionAction, description: "Permission action" })
  @ApiQuery({ name: "resource", enum: PermissionResource, description: "Permission resource" })
  @ApiResponse({ status: 200, description: "Permission check result" })
  async checkPermission(
    @Param("organizationId") organizationId: string,
    @Query("action") action: PermissionAction,
    @Query("resource") resource: PermissionResource,
    @Request() req: { user: UserDto }
  ): Promise<{ allowed: boolean }> {
    const allowed = await this.permissionsService.checkPermission(
      organizationId,
      req.user.id,
      action,
      resource
    )
    return { allowed }
  }

  // ============================================================================
  // Audit Log
  // ============================================================================

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for RBAC admin UI
  @Get("events")
  @ApiOperation({ summary: "Get permission change audit log" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({
    name: "targetType",
    required: false,
    description: "Filter by target type (role or user)",
  })
  @ApiQuery({ name: "targetId", required: false, description: "Filter by target ID" })
  @ApiQuery({ name: "limit", required: false, description: "Number of events to return" })
  @ApiQuery({ name: "offset", required: false, description: "Offset for pagination" })
  @ApiResponse({ status: 200, description: "Permission events", type: PermissionEventsResponseDto })
  async getPermissionEvents(
    @Param("organizationId") organizationId: string,
    @Query("targetType") targetType?: string,
    @Query("targetId") targetId?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
    @Request() _req?: { user: UserDto }
  ): Promise<PermissionEventsResponseDto> {
    return this.permissionsService.getPermissionEvents(organizationId, {
      targetType,
      targetId,
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
    })
  }
}
