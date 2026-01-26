import {
  Controller,
  ForbiddenException,
  Get,
  Param,
  Query,
  Request,
  UseGuards,
} from "@nestjs/common"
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
import { PERMISSION_RESOURCES } from "../constants/default-permissions"
import { PermissionsGuard } from "../guards/permissions.guard"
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

export class EffectivePermissionDto {
  resource: PermissionResource
  action: PermissionAction
  allowed: boolean
  source: "role" | "custom_role" | "user_override"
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
@UseGuards(JwtAuthGuard, PermissionsGuard)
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

  // ============================================================================
  // User Effective Permissions
  // ============================================================================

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
    @Request() req: { user: UserDto }
  ): Promise<EffectivePermissionDto[]> {
    // Users can view their own permissions; viewing others requires manage permission
    if (req.user.id !== userId) {
      const canManage = await this.permissionsService.checkPermission(
        organizationId,
        req.user.id,
        PermissionAction.MANAGE,
        PermissionResource.ORGANIZATION_MEMBER
      )
      if (!canManage) {
        throw new ForbiddenException("You do not have permission to view other users' permissions")
      }
    }
    return this.permissionsService.getEffectivePermissions(organizationId, userId)
  }

  // ============================================================================
  // Audit Log
  // ============================================================================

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
    @Request() req?: { user: UserDto }
  ): Promise<PermissionEventsResponseDto> {
    // Viewing audit logs requires manage permission on roles
    if (req?.user) {
      const canManage = await this.permissionsService.checkPermission(
        organizationId,
        req.user.id,
        PermissionAction.MANAGE,
        PermissionResource.ROLE
      )
      if (!canManage) {
        throw new ForbiddenException("You do not have permission to view permission audit logs")
      }
    }

    // Sanitize pagination bounds
    const parsedLimit = limit ? Math.min(Math.max(parseInt(limit, 10) || 50, 1), 100) : 50
    const parsedOffset = offset ? Math.max(parseInt(offset, 10) || 0, 0) : 0

    return this.permissionsService.getPermissionEvents(organizationId, {
      targetType,
      targetId,
      limit: parsedLimit,
      offset: parsedOffset,
    })
  }
}
