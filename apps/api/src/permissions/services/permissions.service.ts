import { ForbiddenException, Inject, Injectable } from "@nestjs/common"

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
      ROLE: "CustomRole",
    }
    return map[resource]
  }
}
