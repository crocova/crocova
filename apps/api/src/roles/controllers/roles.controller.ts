import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Request,
  UseGuards,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { CheckPermission } from "../../permissions/decorators/check-permission.decorator"
import { PermissionsGuard } from "../../permissions/guards/permissions.guard"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateRoleDto } from "../dtos/create-role.dto"
import { DuplicateRoleDto } from "../dtos/duplicate-role.dto"
import { RoleQueryDto } from "../dtos/role-query.dto"
import {
  ResourcePermissionResponseDto,
  RoleWithMemberCountDto,
  RoleWithPermissionsDto,
} from "../dtos/role.dto"
import { UpdateRoleDto, UpdateRolePermissionsDto } from "../dtos/update-role.dto"
import { RolesService } from "../services/roles.service"

@ApiTags("roles")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("organizations/:organizationId/roles")
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @CheckPermission("read", "CustomRole")
  @ApiOperation({ summary: "List all roles in an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 200, description: "Paginated list of roles" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() _req: { user: UserDto },
    @Query() query: RoleQueryDto
  ): Promise<PaginatedResponseDto<RoleWithMemberCountDto>> {
    return this.rolesService.findAll(organizationId, query)
  }

  @Get("selectable")
  @CheckPermission("read", "CustomRole")
  @ApiOperation({ summary: "Get roles for invitation dropdown" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "List of roles with id, name, description, and color for dropdown selection",
  })
  async getSelectableRoles(
    @Param("organizationId") organizationId: string,
    @Request() _req: { user: UserDto }
  ): Promise<
    Array<{ id: string; name: string; description: string | null; color: string | null }>
  > {
    return this.rolesService.getSelectableRoles(organizationId)
  }

  @Get(":roleId")
  @CheckPermission("read", "CustomRole")
  @ApiOperation({ summary: "Get a role by ID" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "roleId", description: "Role ID" })
  @ApiResponse({
    status: 200,
    description: "Role details with permissions",
    type: RoleWithPermissionsDto,
  })
  @ApiResponse({ status: 404, description: "Role not found" })
  async findById(
    @Param("organizationId") organizationId: string,
    @Param("roleId") roleId: string,
    @Request() _req: { user: UserDto }
  ): Promise<RoleWithPermissionsDto> {
    return this.rolesService.findById(organizationId, roleId)
  }

  @Post()
  @CheckPermission("manage", "CustomRole")
  @ApiOperation({ summary: "Create a new custom role" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 201, description: "Role created", type: RoleWithPermissionsDto })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 409, description: "Role name already exists" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() dto: CreateRoleDto
  ): Promise<RoleWithPermissionsDto> {
    return this.rolesService.create(organizationId, req.user.id, dto)
  }

  @Patch(":roleId")
  @CheckPermission("manage", "CustomRole")
  @ApiOperation({ summary: "Update a role" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "roleId", description: "Role ID" })
  @ApiResponse({ status: 200, description: "Role updated", type: RoleWithPermissionsDto })
  @ApiResponse({
    status: 403,
    description: "Insufficient permissions or cannot modify system role",
  })
  @ApiResponse({ status: 404, description: "Role not found" })
  async update(
    @Param("organizationId") organizationId: string,
    @Param("roleId") roleId: string,
    @Request() req: { user: UserDto },
    @Body() dto: UpdateRoleDto
  ): Promise<RoleWithPermissionsDto> {
    return this.rolesService.update(organizationId, roleId, req.user.id, dto)
  }

  @Delete(":roleId")
  @CheckPermission("manage", "CustomRole")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete a custom role" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "roleId", description: "Role ID" })
  @ApiResponse({ status: 204, description: "Role deleted" })
  @ApiResponse({ status: 400, description: "Role has members assigned" })
  @ApiResponse({ status: 403, description: "Cannot delete system role" })
  @ApiResponse({ status: 404, description: "Role not found" })
  async delete(
    @Param("organizationId") organizationId: string,
    @Param("roleId") roleId: string,
    @Request() req: { user: UserDto }
  ): Promise<void> {
    await this.rolesService.delete(organizationId, roleId, req.user.id)
  }

  @Put(":roleId/permissions")
  @CheckPermission("manage", "CustomRole")
  @ApiOperation({ summary: "Update permissions for a role (replaces all)" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "roleId", description: "Role ID" })
  @ApiResponse({
    status: 200,
    description: "Permissions updated",
    type: [ResourcePermissionResponseDto],
  })
  @ApiResponse({
    status: 403,
    description: "Cannot modify system role or insufficient permissions",
  })
  @ApiResponse({ status: 404, description: "Role not found" })
  async updatePermissions(
    @Param("organizationId") organizationId: string,
    @Param("roleId") roleId: string,
    @Request() req: { user: UserDto },
    @Body() dto: UpdateRolePermissionsDto
  ): Promise<ResourcePermissionResponseDto[]> {
    return this.rolesService.updatePermissions(organizationId, roleId, req.user.id, dto)
  }

  @Post(":roleId/duplicate")
  @CheckPermission("manage", "CustomRole")
  @ApiOperation({ summary: "Duplicate a role" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "roleId", description: "Role ID to duplicate" })
  @ApiResponse({ status: 201, description: "Role duplicated", type: RoleWithPermissionsDto })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Role not found" })
  @ApiResponse({ status: 409, description: "Role name already exists" })
  async duplicate(
    @Param("organizationId") organizationId: string,
    @Param("roleId") roleId: string,
    @Request() req: { user: UserDto },
    @Body() dto: DuplicateRoleDto
  ): Promise<RoleWithPermissionsDto> {
    return this.rolesService.duplicate(organizationId, roleId, req.user.id, dto.name)
  }
}
