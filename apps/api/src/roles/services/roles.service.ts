import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { AppSubjects } from "../../permissions/casl-ability.factory"
import { SYSTEM_ROLES } from "../../permissions/constants/default-permissions"
import { PermissionsRepository } from "../../permissions/repositories/permissions.repository"
import { PermissionLevelMapperService } from "../../permissions/services/permission-level-mapper.service"
import { PermissionsService } from "../../permissions/services/permissions.service"
import { PermissionAction, PermissionResource } from "../../permissions/types/permission.types"
import { CreateRoleDto } from "../dtos/create-role.dto"
import { RoleQueryDto } from "../dtos/role-query.dto"
import {
  ResourcePermissionResponseDto,
  RoleWithMemberCountDto,
  RoleWithPermissionsDto,
} from "../dtos/role.dto"
import { UpdateRoleDto, UpdateRolePermissionsDto } from "../dtos/update-role.dto"
import { RolesRepository, RoleWithPermissions } from "../repositories/roles.repository"

@Injectable()
export class RolesService {
  constructor(
    @Inject(getLoggerToken(RolesService.name))
    private readonly logger: CrocovaLogger,
    private readonly rolesRepository: RolesRepository,
    private readonly permissionsService: PermissionsService,
    private readonly permissionsRepository: PermissionsRepository,
    private readonly permissionLevelMapper: PermissionLevelMapperService
  ) {}

  /**
   * Get all roles for an organization with pagination, search, and sorting.
   */
  async findAll(
    organizationId: string,
    query: RoleQueryDto
  ): Promise<PaginatedResponseDto<RoleWithMemberCountDto>> {
    return this.rolesRepository.findAll(organizationId, query)
  }

  /**
   * Get all roles for dropdown selection (invitation flow).
   * Returns minimal data: id, name, description, color
   */
  async getSelectableRoles(
    organizationId: string
  ): Promise<
    Array<{ id: string; name: string; description: string | null; color: string | null }>
  > {
    return this.rolesRepository.findSelectableRoles(organizationId)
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
      PermissionResource.ROLE
    )

    // Check for duplicate name
    const existing = await this.rolesRepository.findByName(organizationId, dto.name)
    if (existing) {
      throw new ConflictException(`A role with name "${dto.name}" already exists`)
    }

    // Expand simplified resourcePermissions to granular permissions
    const permissionsToGrant = dto.resourcePermissions?.length
      ? this.permissionLevelMapper.expandAll(dto.resourcePermissions).map((p) => ({
          action: p.action,
          resource: p.resource,
          inverted: p.inverted,
        }))
      : []

    // Validate that user has all permissions they're trying to grant
    if (permissionsToGrant.length > 0) {
      await this.validateCanGrantPermissions(organizationId, userId, permissionsToGrant)
    }

    const role = await this.rolesRepository.createWithPermissions(
      {
        organizationId,
        name: dto.name,
        description: dto.description,
        color: dto.color,
      },
      permissionsToGrant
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
      PermissionResource.ROLE
    )

    const role = await this.rolesRepository.findById(roleId)

    if (!role || role.organizationId !== organizationId) {
      throw new NotFoundException("Role not found")
    }

    // Cannot modify system roles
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
        before: { name: role.name, description: role.description },
        after: {
          name: updated.name,
          description: updated.description,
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
      PermissionResource.ROLE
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
   * Update permissions for a role (replace all).
   */
  async updatePermissions(
    organizationId: string,
    roleId: string,
    userId: string,
    dto: UpdateRolePermissionsDto
  ): Promise<ResourcePermissionResponseDto[]> {
    // Check permission
    await this.permissionsService.requirePermission(
      organizationId,
      userId,
      PermissionAction.MANAGE,
      PermissionResource.ROLE
    )

    const role = await this.rolesRepository.findById(roleId)

    if (!role || role.organizationId !== organizationId) {
      throw new NotFoundException("Role not found")
    }

    if (role.isSystem) {
      throw new ForbiddenException("Cannot modify permissions of system roles")
    }

    // Expand simplified resourcePermissions to granular permissions
    const permissionsToGrant = dto.resourcePermissions?.length
      ? this.permissionLevelMapper.expandAll(dto.resourcePermissions).map((p) => ({
          action: p.action,
          resource: p.resource,
          inverted: p.inverted,
        }))
      : []

    // Validate permissions
    if (permissionsToGrant.length > 0) {
      await this.validateCanGrantPermissions(organizationId, userId, permissionsToGrant)
    }

    const permissions = await this.rolesRepository.replacePermissions(roleId, permissionsToGrant)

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

    // Return simplified resource permissions
    return this.permissionLevelMapper.collapseAll(
      permissions.map((p) => ({
        action: p.action,
        resource: p.resource,
        inverted: p.inverted,
      }))
    ) as ResourcePermissionResponseDto[]
  }

  /**
   * Find a system role by name for an organization.
   */
  async findSystemRoleByName(
    organizationId: string,
    name: string
  ): Promise<{ id: string; name: string } | null> {
    const role = await this.rolesRepository.findByName(organizationId, name)
    if (!role || !role.isSystem) {
      return null
    }
    return { id: role.id, name: role.name }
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

      const permissionInputs = systemRole.permissions.map((p) => ({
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
      PermissionResource.ROLE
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
    permissions: Array<{
      action: PermissionAction
      resource: PermissionResource
      inverted?: boolean
    }>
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
      ROLE: "CustomRole",
    }
    return map[resource]
  }

  private toRoleWithPermissionsDto(role: RoleWithPermissions): RoleWithPermissionsDto {
    // Collapse granular permissions to simplified levels
    const resourcePermissions = this.permissionLevelMapper.collapseAll(
      role.permissions.map((p) => ({
        action: p.action,
        resource: p.resource,
        inverted: p.inverted,
      }))
    ) as ResourcePermissionResponseDto[]

    return {
      id: role.id,
      organizationId: role.organizationId,
      name: role.name,
      description: role.description,
      isSystem: role.isSystem,
      color: role.color,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
      resourcePermissions,
    }
  }
}
