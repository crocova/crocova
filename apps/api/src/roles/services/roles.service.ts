import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { AppSubjects } from "../../permissions/casl-ability.factory"
import {
  DEFAULT_ROLE_PERMISSIONS,
  SYSTEM_ROLES,
} from "../../permissions/constants/default-permissions"
import { PermissionsRepository } from "../../permissions/repositories/permissions.repository"
import { PermissionsService } from "../../permissions/services/permissions.service"
import { PermissionAction, PermissionResource } from "../../permissions/types/permission.types"
import { CreateRoleDto, CreateRolePermissionDto } from "../dtos/create-role.dto"
import { RolePermissionDto, RoleWithMemberCountDto, RoleWithPermissionsDto } from "../dtos/role.dto"
import { UpdateRoleDto, UpdateRolePermissionsDto } from "../dtos/update-role.dto"
import { RolesRepository, RoleWithPermissions } from "../repositories/roles.repository"

@Injectable()
export class RolesService {
  constructor(
    @Inject(getLoggerToken(RolesService.name))
    private readonly logger: CrocovaLogger,
    private readonly rolesRepository: RolesRepository,
    private readonly permissionsService: PermissionsService,
    private readonly permissionsRepository: PermissionsRepository
  ) {}

  /**
   * Get all roles for an organization.
   */
  async findAll(organizationId: string): Promise<RoleWithMemberCountDto[]> {
    return this.rolesRepository.findAll(organizationId)
  }

  /**
   * Get a role by ID with permissions.
   */
  async findById(organizationId: string, roleId: string): Promise<RoleWithPermissionsDto> {
    const role = await this.rolesRepository.findById(roleId)

    if (!role || role.organizationId !== organizationId) {
      throw new NotFoundException("Role not found")
    }

    return this.toRoleWithPermissionsDto(role)
  }

  /**
   * Create a new custom role.
   */
  async create(
    organizationId: string,
    userId: string,
    dto: CreateRoleDto
  ): Promise<RoleWithPermissionsDto> {
    // Check permission
    await this.permissionsService.requirePermission(
      organizationId,
      userId,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_MEMBER
    )

    // Check for duplicate name
    const existing = await this.rolesRepository.findByName(organizationId, dto.name)
    if (existing) {
      throw new ConflictException(`A role with name "${dto.name}" already exists`)
    }

    // Validate that user has all permissions they're trying to grant
    if (dto.permissions && dto.permissions.length > 0) {
      await this.validateCanGrantPermissions(organizationId, userId, dto.permissions)
    }

    const role = await this.rolesRepository.createWithPermissions(
      {
        organizationId,
        name: dto.name,
        description: dto.description,
        isDefault: dto.isDefault,
        color: dto.color,
      },
      dto.permissions ?? []
    )

    // Log the event
    await this.permissionsRepository.logPermissionEvent({
      organizationId,
      action: "ROLE_CREATED",
      targetType: "role",
      targetId: role.id,
      userId,
      changes: {
        name: role.name,
        description: role.description,
        isDefault: role.isDefault,
        permissionCount: role.permissions.length,
      },
    })

    this.logger.log("Custom role created", {
      organizationId,
      roleId: role.id,
      roleName: role.name,
      createdBy: userId,
    })

    return this.toRoleWithPermissionsDto(role)
  }

  /**
   * Update a role's metadata.
   */
  async update(
    organizationId: string,
    roleId: string,
    userId: string,
    dto: UpdateRoleDto
  ): Promise<RoleWithPermissionsDto> {
    // Check permission
    await this.permissionsService.requirePermission(
      organizationId,
      userId,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_MEMBER
    )

    const role = await this.rolesRepository.findById(roleId)

    if (!role || role.organizationId !== organizationId) {
      throw new NotFoundException("Role not found")
    }

    // Cannot modify system roles (except isDefault)
    if (role.isSystem && (dto.name || dto.description || dto.color)) {
      throw new ForbiddenException("Cannot modify system role properties")
    }

    // Check for duplicate name
    if (dto.name && dto.name !== role.name) {
      const existing = await this.rolesRepository.findByName(organizationId, dto.name)
      if (existing) {
        throw new ConflictException(`A role with name "${dto.name}" already exists`)
      }
    }

    const updated = await this.rolesRepository.update(roleId, {
      name: dto.name,
      description: dto.description,
      isDefault: dto.isDefault,
      color: dto.color,
    })

    // Log the event
    await this.permissionsRepository.logPermissionEvent({
      organizationId,
      action: "ROLE_UPDATED",
      targetType: "role",
      targetId: role.id,
      userId,
      changes: {
        before: { name: role.name, description: role.description, isDefault: role.isDefault },
        after: {
          name: updated.name,
          description: updated.description,
          isDefault: updated.isDefault,
        },
      },
    })

    this.logger.log("Custom role updated", {
      organizationId,
      roleId,
      updatedBy: userId,
    })

    const refreshed = await this.rolesRepository.findById(roleId)
    return this.toRoleWithPermissionsDto(refreshed!)
  }

  /**
   * Delete a custom role.
   */
  async delete(organizationId: string, roleId: string, userId: string): Promise<void> {
    // Check permission
    await this.permissionsService.requirePermission(
      organizationId,
      userId,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_MEMBER
    )

    const role = await this.rolesRepository.findById(roleId)

    if (!role || role.organizationId !== organizationId) {
      throw new NotFoundException("Role not found")
    }

    if (role.isSystem) {
      throw new ForbiddenException("Cannot delete system roles")
    }

    // Check if any members are assigned to this role
    const memberCount = await this.rolesRepository.countMembers(roleId)
    if (memberCount > 0) {
      throw new BadRequestException(
        `Cannot delete role "${role.name}" as it is assigned to ${memberCount} member(s). ` +
          "Please reassign these members to a different role first."
      )
    }

    await this.rolesRepository.delete(roleId)

    // Log the event
    await this.permissionsRepository.logPermissionEvent({
      organizationId,
      action: "ROLE_DELETED",
      targetType: "role",
      targetId: roleId,
      userId,
      changes: { name: role.name },
    })

    this.logger.log("Custom role deleted", {
      organizationId,
      roleId,
      roleName: role.name,
      deletedBy: userId,
    })
  }

  /**
   * Get permissions for a role.
   */
  async getPermissions(organizationId: string, roleId: string): Promise<RolePermissionDto[]> {
    const role = await this.rolesRepository.findById(roleId)

    if (!role || role.organizationId !== organizationId) {
      throw new NotFoundException("Role not found")
    }

    return role.permissions.map((p) => ({
      id: p.id,
      action: p.action,
      resource: p.resource,
      conditions: p.conditions as Record<string, unknown> | null,
      fields: p.fields,
      inverted: p.inverted,
    }))
  }

  /**
   * Update permissions for a role (replace all).
   */
  async updatePermissions(
    organizationId: string,
    roleId: string,
    userId: string,
    dto: UpdateRolePermissionsDto
  ): Promise<RolePermissionDto[]> {
    // Check permission
    await this.permissionsService.requirePermission(
      organizationId,
      userId,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_MEMBER
    )

    const role = await this.rolesRepository.findById(roleId)

    if (!role || role.organizationId !== organizationId) {
      throw new NotFoundException("Role not found")
    }

    if (role.isSystem) {
      throw new ForbiddenException("Cannot modify permissions of system roles")
    }

    // Validate permissions
    await this.validateCanGrantPermissions(organizationId, userId, dto.permissions)

    const permissions = await this.rolesRepository.replacePermissions(roleId, dto.permissions)

    // Log the event
    await this.permissionsRepository.logPermissionEvent({
      organizationId,
      action: "ROLE_PERMISSIONS_UPDATED",
      targetType: "role",
      targetId: roleId,
      userId,
      changes: {
        permissionCount: permissions.length,
      },
    })

    this.logger.log("Role permissions updated", {
      organizationId,
      roleId,
      permissionCount: permissions.length,
      updatedBy: userId,
    })

    return permissions.map((p) => ({
      id: p.id,
      action: p.action,
      resource: p.resource,
      conditions: p.conditions as Record<string, unknown> | null,
      fields: p.fields,
      inverted: p.inverted,
    }))
  }

  /**
   * Seed default system roles for an organization.
   * Called when a new organization is created.
   */
  async seedSystemRoles(organizationId: string): Promise<void> {
    for (const systemRole of SYSTEM_ROLES) {
      // Check if role already exists
      const existing = await this.rolesRepository.findByName(organizationId, systemRole.name)
      if (existing) {
        continue
      }

      // Get default permissions for this role
      const defaultPermissions = DEFAULT_ROLE_PERMISSIONS[systemRole.mappedRole]
      const permissionInputs = defaultPermissions.map((p) => ({
        action: p.action,
        resource: p.resource,
        conditions: p.conditions as Record<string, unknown> | undefined,
        fields: p.fields,
        inverted: p.inverted,
      }))

      await this.rolesRepository.createWithPermissions(
        {
          organizationId,
          name: systemRole.name,
          description: systemRole.description,
          isSystem: true,
          isDefault: systemRole.isDefault,
          color: systemRole.color,
        },
        permissionInputs
      )
    }

    this.logger.log("System roles seeded for organization", { organizationId })
  }

  /**
   * Duplicate an existing role.
   */
  async duplicate(
    organizationId: string,
    roleId: string,
    userId: string,
    newName: string
  ): Promise<RoleWithPermissionsDto> {
    // Check permission
    await this.permissionsService.requirePermission(
      organizationId,
      userId,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_MEMBER
    )

    const sourceRole = await this.rolesRepository.findById(roleId)

    if (!sourceRole || sourceRole.organizationId !== organizationId) {
      throw new NotFoundException("Role not found")
    }

    // Check for duplicate name
    const existing = await this.rolesRepository.findByName(organizationId, newName)
    if (existing) {
      throw new ConflictException(`A role with name "${newName}" already exists`)
    }

    const permissions = sourceRole.permissions.map((p) => ({
      action: p.action,
      resource: p.resource,
      conditions: p.conditions as Record<string, unknown> | undefined,
      fields: p.fields,
      inverted: p.inverted,
    }))

    const newRole = await this.rolesRepository.createWithPermissions(
      {
        organizationId,
        name: newName,
        description: sourceRole.description ?? undefined,
        isDefault: false,
        color: sourceRole.color ?? undefined,
      },
      permissions
    )

    // Log the event
    await this.permissionsRepository.logPermissionEvent({
      organizationId,
      action: "ROLE_DUPLICATED",
      targetType: "role",
      targetId: newRole.id,
      userId,
      changes: {
        sourceRoleId: roleId,
        sourceRoleName: sourceRole.name,
        newRoleName: newName,
      },
    })

    this.logger.log("Role duplicated", {
      organizationId,
      sourceRoleId: roleId,
      newRoleId: newRole.id,
      duplicatedBy: userId,
    })

    return this.toRoleWithPermissionsDto(newRole)
  }

  /**
   * Validate that the user has all permissions they're trying to grant.
   */
  private async validateCanGrantPermissions(
    organizationId: string,
    userId: string,
    permissions: CreateRolePermissionDto[]
  ): Promise<void> {
    const ability = await this.permissionsService.buildAbilityForUser(organizationId, userId)

    for (const perm of permissions) {
      // Skip inverted (deny) rules - users can add deny rules even for permissions they don't have
      if (perm.inverted) {
        continue
      }

      const subject = this.mapResourceToSubject(perm.resource)
      const action = perm.action.toLowerCase() as
        | "create"
        | "read"
        | "update"
        | "delete"
        | "publish"
        | "archive"
        | "manage"

      // Check if user has the permission or can manage the resource
      const canGrant = ability.can(action, subject) || ability.can("manage", subject)

      if (!canGrant) {
        throw new ForbiddenException(
          `You cannot grant the ${perm.action} permission for ${perm.resource} because you don't have it`
        )
      }
    }
  }

  /**
   * Map resource enum to CASL subject.
   */
  private mapResourceToSubject(resource: PermissionResource): AppSubjects {
    const map: Record<PermissionResource, AppSubjects> = {
      JOB_POSTING: "JobPosting",
      APPLICATION: "Application",
      APPLICANT: "Applicant",
      EMAIL_TEMPLATE: "EmailTemplate",
      JOURNEY: "Journey",
      TEAM: "Team",
      TEAM_MEMBER: "TeamMember",
      ORGANIZATION_MEMBER: "OrganizationMember",
      ORGANIZATION_SETTINGS: "Organization",
      DEPARTMENT: "Department",
      INTERVIEW: "ScheduledInterview",
      INTERVIEWER_POOL: "InterviewerPool",
      CAREER_PAGE: "CareerPage",
      REPORT: "Organization",
    }
    return map[resource]
  }

  /**
   * Assign a custom role to a member.
   */
  async assignRoleToMember(
    organizationId: string,
    roleId: string,
    targetUserId: string,
    assignedById: string
  ): Promise<void> {
    // Check permission
    await this.permissionsService.requirePermission(
      organizationId,
      assignedById,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_MEMBER
    )

    // Verify role exists and belongs to the organization
    const role = await this.rolesRepository.findById(roleId)
    if (!role || role.organizationId !== organizationId) {
      throw new NotFoundException("Role not found")
    }

    // Verify target user is a member
    const membership = await this.rolesRepository.findMemberByOrgAndUser(
      organizationId,
      targetUserId
    )

    if (!membership) {
      throw new NotFoundException("Member not found")
    }

    // Assign the role
    await this.rolesRepository.assignToMember(membership.id, roleId)

    // Log the event
    await this.permissionsRepository.logPermissionEvent({
      organizationId,
      action: "ROLE_ASSIGNED",
      targetType: "user",
      targetId: targetUserId,
      userId: assignedById,
      changes: {
        roleId,
        roleName: role.name,
        previousRoleId: membership.customRoleId,
      },
    })

    this.logger.log("Role assigned to member", {
      organizationId,
      roleId,
      targetUserId,
      assignedBy: assignedById,
    })
  }

  /**
   * Unassign a custom role from a member (revert to default role based on OrganizationRole).
   */
  async unassignRoleFromMember(
    organizationId: string,
    targetUserId: string,
    unassignedById: string
  ): Promise<void> {
    // Check permission
    await this.permissionsService.requirePermission(
      organizationId,
      unassignedById,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_MEMBER
    )

    // Verify target user is a member
    const membership = await this.rolesRepository.findMemberByOrgAndUser(
      organizationId,
      targetUserId
    )

    if (!membership) {
      throw new NotFoundException("Member not found")
    }

    const previousRoleId = membership.customRoleId

    // Remove the custom role assignment
    await this.rolesRepository.assignToMember(membership.id, null)

    // Log the event
    await this.permissionsRepository.logPermissionEvent({
      organizationId,
      action: "ROLE_UNASSIGNED",
      targetType: "user",
      targetId: targetUserId,
      userId: unassignedById,
      changes: {
        previousRoleId,
      },
    })

    this.logger.log("Role unassigned from member", {
      organizationId,
      targetUserId,
      previousRoleId,
      unassignedBy: unassignedById,
    })
  }

  /**
   * Get all members assigned to a specific role.
   */
  async getRoleMembers(
    organizationId: string,
    roleId: string
  ): Promise<
    Array<{
      id: string
      userId: string
      role: string
      user: { id: string; email: string; name: string | null; image: string | null }
    }>
  > {
    const role = await this.rolesRepository.findById(roleId)
    if (!role || role.organizationId !== organizationId) {
      throw new NotFoundException("Role not found")
    }

    return this.rolesRepository.findMembersByRoleId(roleId)
  }

  private toRoleWithPermissionsDto(role: RoleWithPermissions): RoleWithPermissionsDto {
    return {
      id: role.id,
      organizationId: role.organizationId,
      name: role.name,
      description: role.description,
      isSystem: role.isSystem,
      isDefault: role.isDefault,
      color: role.color,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
      permissions: role.permissions.map((p) => ({
        id: p.id,
        action: p.action,
        resource: p.resource,
        conditions: p.conditions as Record<string, unknown> | null,
        fields: p.fields,
        inverted: p.inverted,
      })),
    }
  }
}
