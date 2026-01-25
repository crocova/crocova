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
  Request,
  UseGuards,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { PermissionsService } from "../../permissions/services/permissions.service"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateRoleDto } from "../dtos/create-role.dto"
import { RolePermissionDto, RoleWithMemberCountDto, RoleWithPermissionsDto } from "../dtos/role.dto"
import { UpdateRoleDto, UpdateRolePermissionsDto } from "../dtos/update-role.dto"
import { RolesService } from "../services/roles.service"

@ApiTags("roles")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/roles")
export class RolesController {
  constructor(
    private readonly rolesService: RolesService,
    private readonly permissionsService: PermissionsService
  ) {}

  @Get()
  @ApiOperation({ summary: "List all roles in an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 200, description: "List of roles", type: [RoleWithMemberCountDto] })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() _req: { user: UserDto }
  ): Promise<RoleWithMemberCountDto[]> {
    return this.rolesService.findAll(organizationId)
  }

  @Get(":roleId")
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

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for RBAC admin UI
  @Get(":roleId/permissions")
  @ApiOperation({ summary: "Get permissions for a role" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "roleId", description: "Role ID" })
  @ApiResponse({ status: 200, description: "List of permissions", type: [RolePermissionDto] })
  @ApiResponse({ status: 404, description: "Role not found" })
  async getPermissions(
    @Param("organizationId") organizationId: string,
    @Param("roleId") roleId: string,
    @Request() _req: { user: UserDto }
  ): Promise<RolePermissionDto[]> {
    return this.rolesService.getPermissions(organizationId, roleId)
  }

  @Put(":roleId/permissions")
  @ApiOperation({ summary: "Update permissions for a role (replaces all)" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "roleId", description: "Role ID" })
  @ApiResponse({ status: 200, description: "Permissions updated", type: [RolePermissionDto] })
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
  ): Promise<RolePermissionDto[]> {
    return this.rolesService.updatePermissions(organizationId, roleId, req.user.id, dto)
  }

  @Post(":roleId/duplicate")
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
    @Body() body: { name: string }
  ): Promise<RoleWithPermissionsDto> {
    return this.rolesService.duplicate(organizationId, roleId, req.user.id, body.name)
  }

  // ============================================================================
  // Role Assignment
  // ============================================================================

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for RBAC admin UI
  @Post(":roleId/assign/:userId")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Assign a role to a member" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "roleId", description: "Role ID to assign" })
  @ApiParam({ name: "userId", description: "User ID to assign the role to" })
  @ApiResponse({ status: 200, description: "Role assigned successfully" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Role or member not found" })
  async assignRole(
    @Param("organizationId") organizationId: string,
    @Param("roleId") roleId: string,
    @Param("userId") userId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.rolesService.assignRoleToMember(organizationId, roleId, userId, req.user.id)
    return { success: true }
  }

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for RBAC admin UI
  @Post(":roleId/unassign/:userId")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Unassign a role from a member (revert to default)" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "roleId", description: "Role ID to unassign" })
  @ApiParam({ name: "userId", description: "User ID to unassign the role from" })
  @ApiResponse({ status: 200, description: "Role unassigned successfully" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Member not found" })
  async unassignRole(
    @Param("organizationId") organizationId: string,
    @Param("roleId") roleId: string,
    @Param("userId") userId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.rolesService.unassignRoleFromMember(organizationId, userId, req.user.id)
    return { success: true }
  }

  // eslint-disable-next-line crocova/no-unused-endpoints -- Reserved for RBAC admin UI
  @Get(":roleId/members")
  @ApiOperation({ summary: "Get all members assigned to a role" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "roleId", description: "Role ID" })
  @ApiResponse({ status: 200, description: "List of members assigned to the role" })
  @ApiResponse({ status: 404, description: "Role not found" })
  async getRoleMembers(
    @Param("organizationId") organizationId: string,
    @Param("roleId") roleId: string,
    @Request() _req: { user: UserDto }
  ) {
    return this.rolesService.getRoleMembers(organizationId, roleId)
  }
}
