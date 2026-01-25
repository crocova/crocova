import { ForbiddenException, Inject, Injectable, NotFoundException } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { CaslAbility, CaslAbilityFactory } from "../casl-ability.factory"
import { PermissionsRepository } from "../repositories/permissions.repository"
import {
  AbilityContext,
  AppSubjects,
  mapActionToAbility,
  mapResourceToSubject,
  PermissionAction,
  PermissionResource,
} from "../types/permission.types"

export interface GrantUserPermissionDto {
  userId: string
  action: PermissionAction
  resource: PermissionResource
  conditions?: Record<string, unknown>
  fields?: string[]
  inverted?: boolean
  reason?: string
  expiresAt?: Date
}

export interface RevokeUserPermissionDto {
  userId: string
  action: PermissionAction
  resource: PermissionResource
}

export interface UserPermissionDto {
  id: string
  userId: string
  action: PermissionAction
  resource: PermissionResource
  conditions: Record<string, unknown> | null
  fields: string[]
  inverted: boolean
  reason: string | null
  grantedById: string | null
  expiresAt: Date | null
  createdAt: Date
}

export interface UserPermission {
  id: string
  userId: string
  action: PermissionAction
  resource: PermissionResource
  conditions: unknown
  fields: string[]
  inverted: boolean
  reason: string | null
  grantedById: string | null
  expiresAt: Date | null
  createdAt: Date
}

@Injectable()
export class PermissionsService {
  constructor(
    @Inject(getLoggerToken(PermissionsService.name))
    private readonly logger: CrocovaLogger,
    private readonly permissionsRepository: PermissionsRepository,
    private readonly caslAbilityFactory: CaslAbilityFactory
  ) {}

  /**
   * Build ability for a user in an organization.
   */
  async buildAbilityForUser(organizationId: string, userId: string): Promise<CaslAbility> {
    const membership = await this.permissionsRepository.findMembershipForAbility(
      organizationId,
      userId
    )

    if (!membership || membership.status !== "ACTIVE") {
      // Return empty ability for non-members
      return this.caslAbilityFactory.createForUser({
        userId,
        organizationId,
        membership: null,
      })
    }

    const context: AbilityContext = {
      userId,
      organizationId,
      membership: {
        id: membership.id,
        role: membership.role,
        customRoleId: membership.customRoleId,
      },
    }

    return this.caslAbilityFactory.createForUser(context)
  }

  /**
   * Check if a user has a specific permission.
   */
  async checkPermission(
    organizationId: string,
    userId: string,
    action: PermissionAction,
    resource: PermissionResource
  ): Promise<boolean> {
    const ability = await this.buildAbilityForUser(organizationId, userId)
    const caslAction = mapActionToAbility(action)
    const subject = mapResourceToSubject(resource)
    return ability.can(caslAction, subject)
  }

  /**
   * Require a permission - throws ForbiddenException if not allowed.
   */
  async requirePermission(
    organizationId: string,
    userId: string,
    action: PermissionAction,
    resource: PermissionResource
  ): Promise<void> {
    const allowed = await this.checkPermission(organizationId, userId, action, resource)
    if (!allowed) {
      throw new ForbiddenException(
        `You do not have permission to ${action.toLowerCase()} ${resource}`
      )
    }
  }

  /**
   * Get all user permission overrides for a member.
   */
  async getUserPermissions(organizationId: string, userId: string): Promise<UserPermissionDto[]> {
    const permissions = await this.permissionsRepository.findUserPermissions(organizationId, userId)
    return permissions.map((p) => this.toUserPermissionDto(p))
  }

  /**
   * Grant a permission to a specific user.
   */
  async grantUserPermission(
    organizationId: string,
    grantedById: string,
    dto: GrantUserPermissionDto
  ): Promise<UserPermissionDto> {
    // Verify the granting user has permission to manage permissions
    const granterAbility = await this.buildAbilityForUser(organizationId, grantedById)
    if (!granterAbility.can("manage", "OrganizationMember")) {
      throw new ForbiddenException("You do not have permission to manage member permissions")
    }

    // Prevent escalation: cannot grant permissions you don't have
    const caslAction = mapActionToAbility(dto.action)
    const subject = mapResourceToSubject(dto.resource)
    if (!granterAbility.can(caslAction, subject) && !granterAbility.can("manage", subject)) {
      throw new ForbiddenException("You cannot grant permissions you do not have")
    }

    // Verify target user is a member
    const membership = await this.permissionsRepository.findMemberByOrgAndUser(
      organizationId,
      dto.userId
    )

    if (!membership) {
      throw new NotFoundException("User is not a member of this organization")
    }

    // Create or update the permission
    const permission = await this.permissionsRepository.upsertUserPermission({
      organizationId,
      userId: dto.userId,
      action: dto.action,
      resource: dto.resource,
      conditions: dto.conditions,
      fields: dto.fields,
      inverted: dto.inverted ?? false,
      reason: dto.reason,
      grantedById,
      expiresAt: dto.expiresAt,
    })

    // Log the event
    await this.permissionsRepository.logPermissionEvent({
      organizationId,
      action: dto.inverted ? "PERMISSION_REVOKED" : "PERMISSION_GRANTED",
      targetType: "user",
      targetId: dto.userId,
      userId: grantedById,
      changes: {
        action: dto.action,
        resource: dto.resource,
        inverted: dto.inverted ?? false,
        reason: dto.reason,
        expiresAt: dto.expiresAt,
      },
    })

    this.logger.log("User permission granted", {
      organizationId,
      targetUserId: dto.userId,
      grantedById,
      action: dto.action,
      resource: dto.resource,
    })

    return this.toUserPermissionDto(permission)
  }

  /**
   * Revoke a specific permission from a user.
   */
  async revokeUserPermission(
    organizationId: string,
    revokedById: string,
    dto: RevokeUserPermissionDto
  ): Promise<void> {
    // Verify the revoking user has permission to manage permissions
    const ability = await this.buildAbilityForUser(organizationId, revokedById)
    if (!ability.can("manage", "OrganizationMember")) {
      throw new ForbiddenException("You do not have permission to manage member permissions")
    }

    const deleted = await this.permissionsRepository.deleteUserPermission(
      organizationId,
      dto.userId,
      dto.action,
      dto.resource
    )

    if (!deleted) {
      throw new NotFoundException("Permission not found")
    }

    // Log the event
    await this.permissionsRepository.logPermissionEvent({
      organizationId,
      action: "PERMISSION_REMOVED",
      targetType: "user",
      targetId: dto.userId,
      userId: revokedById,
      changes: {
        action: dto.action,
        resource: dto.resource,
      },
    })

    this.logger.log("User permission revoked", {
      organizationId,
      targetUserId: dto.userId,
      revokedById,
      action: dto.action,
      resource: dto.resource,
    })
  }

  /**
   * Get the full permission matrix for an organization.
   * Shows all roles and their permissions.
   */
  async getPermissionMatrix(organizationId: string): Promise<{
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
  }> {
    const roles = await this.permissionsRepository.findRolesWithPermissions(organizationId)

    return {
      resources: Object.values(PermissionResource).map((r) => ({
        value: r,
        label: this.formatResourceLabel(r as PermissionResource),
      })),
      actions: Object.values(PermissionAction).map((a) => ({
        value: a,
        label: a.charAt(0) + a.slice(1).toLowerCase(),
      })),
      roles: roles.map((role) => ({
        id: role.id,
        name: role.name,
        isSystem: role.isSystem,
        permissions: role.permissions.map((p) => ({
          resource: p.resource,
          action: p.action,
          inverted: p.inverted,
          conditions: p.conditions as Record<string, unknown> | null,
        })),
      })),
    }
  }

  /**
   * Get effective permissions for a user.
   */
  async getEffectivePermissions(
    organizationId: string,
    userId: string
  ): Promise<
    Array<{
      resource: PermissionResource
      action: PermissionAction
      allowed: boolean
      source: "role" | "custom_role" | "user_override"
    }>
  > {
    const ability = await this.buildAbilityForUser(organizationId, userId)
    const effectivePermissions: Array<{
      resource: PermissionResource
      action: PermissionAction
      allowed: boolean
      source: "role" | "custom_role" | "user_override"
    }> = []

    // Check every resource/action combination
    for (const resource of Object.values(PermissionResource)) {
      for (const action of Object.values(PermissionAction)) {
        const caslAction = action.toLowerCase() as
          | "create"
          | "read"
          | "update"
          | "delete"
          | "publish"
          | "archive"
          | "manage"
        const subject = this.mapResourceToSubject(resource)
        const allowed = ability.can(caslAction, subject)

        effectivePermissions.push({
          resource,
          action,
          allowed,
          source: "role", // Simplified - could be enhanced to track actual source
        })
      }
    }

    return effectivePermissions
  }

  /**
   * Get permission events for an organization.
   */
  async getPermissionEvents(
    organizationId: string,
    options: {
      targetType?: string
      targetId?: string
      limit?: number
      offset?: number
    }
  ): Promise<{
    events: Array<{
      id: string
      action: string
      targetType: string
      targetId: string
      userId: string
      changes: Record<string, unknown> | null
      createdAt: Date
    }>
    total: number
  }> {
    return this.permissionsRepository.getPermissionEvents(organizationId, options)
  }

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
   * Format resource enum value to human-readable label.
   */
  private formatResourceLabel(resource: PermissionResource): string {
    return resource
      .split("_")
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(" ")
  }

  private toUserPermissionDto(permission: UserPermission): UserPermissionDto {
    return {
      id: permission.id,
      userId: permission.userId,
      action: permission.action,
      resource: permission.resource,
      conditions: permission.conditions as Record<string, unknown> | null,
      fields: permission.fields,
      inverted: permission.inverted,
      reason: permission.reason,
      grantedById: permission.grantedById,
      expiresAt: permission.expiresAt,
      createdAt: permission.createdAt,
    }
  }
}
