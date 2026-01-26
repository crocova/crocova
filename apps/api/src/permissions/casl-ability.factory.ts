import { AbilityBuilder, createMongoAbility, MongoAbility } from "@casl/ability"
import { Injectable } from "@nestjs/common"
import { OrganizationRole, RolePermission, UserPermission } from "@prisma/client"

import { PrismaService } from "../prisma/prisma.service"
import { DEFAULT_ROLE_PERMISSIONS } from "./constants/default-permissions"
import {
  AbilityContext,
  AppActions,
  mapActionToAbility,
  mapResourceToSubject,
  PermissionRule,
} from "./types/permission.types"

// Subject types for CASL - using strings for simplicity
export type AppSubjects =
  | "JobPosting"
  | "Application"
  | "Applicant"
  | "EmailTemplate"
  | "Journey"
  | "Team"
  | "TeamMember"
  | "OrganizationMember"
  | "Organization"
  | "Department"
  | "ScheduledInterview"
  | "InterviewerPool"
  | "CareerPage"
  | "CustomRole"
  | "RolePermission"
  | "UserPermission"
  | "all"

// Use MongoAbility which is compatible with conditions
export type CaslAbility = MongoAbility<[AppActions, AppSubjects]>

@Injectable()
export class CaslAbilityFactory {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Create a CASL Ability instance for a user within an organization.
   * Permission resolution order:
   * 1. Default permissions from OrganizationRole (OWNER, ADMIN, MEMBER, VIEWER)
   * 2. Custom role permissions (if assigned)
   * 3. User-specific permission overrides
   */
  async createForUser(context: AbilityContext): Promise<CaslAbility> {
    const { userId, organizationId, membership } = context

    const { can, cannot, build } = new AbilityBuilder<CaslAbility>(createMongoAbility)

    if (!membership) {
      // No membership = no permissions
      return build()
    }

    // Step 1: Apply default permissions based on OrganizationRole
    const defaultPermissions = DEFAULT_ROLE_PERMISSIONS[membership.role as OrganizationRole]
    if (defaultPermissions) {
      this.applyPermissionRules(can, cannot, defaultPermissions, userId)
    }

    // Step 2: Apply custom role permissions if assigned
    if (membership.customRoleId) {
      const rolePermissions = await this.loadRolePermissions(membership.customRoleId)
      this.applyDatabasePermissions(can, cannot, rolePermissions, userId)
    }

    // Step 3: Apply user-specific permission overrides
    const userPermissions = await this.loadUserPermissions(organizationId, userId)
    this.applyDatabasePermissions(can, cannot, userPermissions, userId)

    return build()
  }

  /**
   * Create ability from a preloaded set of permissions (for performance optimization).
   * Use this when permissions are already loaded (e.g., from cache).
   */
  createFromPermissions(
    defaultRole: OrganizationRole,
    rolePermissions: RolePermission[],
    userPermissions: UserPermission[],
    userId: string
  ): CaslAbility {
    const { can, cannot, build } = new AbilityBuilder<CaslAbility>(createMongoAbility)

    // Apply default permissions
    const defaultPermissions = DEFAULT_ROLE_PERMISSIONS[defaultRole]
    if (defaultPermissions) {
      this.applyPermissionRules(can, cannot, defaultPermissions, userId)
    }

    // Apply role permissions
    this.applyDatabasePermissions(can, cannot, rolePermissions, userId)

    // Apply user permissions
    this.applyDatabasePermissions(can, cannot, userPermissions, userId)

    return build()
  }

  /**
   * Apply default permission rules from constants.
   */
  private applyPermissionRules(
    can: AbilityBuilder<CaslAbility>["can"],
    cannot: AbilityBuilder<CaslAbility>["cannot"],
    rules: PermissionRule[],
    userId: string
  ): void {
    for (const rule of rules) {
      const action = mapActionToAbility(rule.action)
      const subject = mapResourceToSubject(rule.resource)
      const conditions = this.interpolateConditions(rule.conditions, userId)
      const fields = rule.fields && rule.fields.length > 0 ? rule.fields : undefined

      this.applyRule(can, cannot, action, subject, conditions, fields, rule.inverted)
    }
  }

  /**
   * Apply permissions from database records.
   */
  private applyDatabasePermissions(
    can: AbilityBuilder<CaslAbility>["can"],
    cannot: AbilityBuilder<CaslAbility>["cannot"],
    permissions: Array<RolePermission | UserPermission>,
    userId: string
  ): void {
    for (const perm of permissions) {
      const action = mapActionToAbility(perm.action)
      const subject = mapResourceToSubject(perm.resource)
      const conditions = this.interpolateConditions(
        perm.conditions as Record<string, unknown> | null,
        userId
      )
      const fields = perm.fields && perm.fields.length > 0 ? perm.fields : undefined

      this.applyRule(can, cannot, action, subject, conditions, fields, perm.inverted)
    }
  }

  /**
   * Apply a single permission rule.
   */
  private applyRule(
    can: AbilityBuilder<CaslAbility>["can"],
    cannot: AbilityBuilder<CaslAbility>["cannot"],
    action: AppActions,
    subject: Exclude<AppSubjects, "all">,
    conditions: Record<string, unknown> | undefined,
    fields: string[] | undefined,
    inverted: boolean
  ): void {
    const method = inverted ? cannot : can

    if (conditions && fields) {
      method(action, subject, fields, conditions)
    } else if (conditions) {
      method(action, subject, conditions)
    } else if (fields) {
      method(action, subject, fields)
    } else {
      method(action, subject)
    }
  }

  /**
   * Interpolate condition placeholders with actual values.
   * Supports ${user.id} placeholder for resource ownership checks.
   */
  private interpolateConditions(
    conditions: Record<string, unknown> | null | undefined,
    userId: string
  ): Record<string, unknown> | undefined {
    if (!conditions) {
      return undefined
    }

    const result: Record<string, unknown> = {}

    for (const [key, value] of Object.entries(conditions)) {
      if (typeof value === "string") {
        // Replace ${user.id} placeholder
        result[key] = value.replace(/\$\{user\.id\}/g, userId)
      } else if (Array.isArray(value)) {
        // Preserve array structure and interpolate elements
        result[key] = value.map((item) => {
          if (typeof item === "string") {
            return item.replace(/\$\{user\.id\}/g, userId)
          }
          if (typeof item === "object" && item !== null) {
            return this.interpolateConditions(item as Record<string, unknown>, userId)
          }
          return item
        })
      } else if (typeof value === "object" && value !== null) {
        // Recursively process nested objects
        result[key] = this.interpolateConditions(value as Record<string, unknown>, userId)
      } else {
        result[key] = value
      }
    }

    return result
  }

  /**
   * Load role permissions from database.
   */
  private async loadRolePermissions(roleId: string): Promise<RolePermission[]> {
    return this.prisma.rolePermission.findMany({
      where: { roleId },
    })
  }

  /**
   * Load user-specific permission overrides from database.
   * Filters out expired permissions.
   */
  private async loadUserPermissions(
    organizationId: string,
    userId: string
  ): Promise<UserPermission[]> {
    const now = new Date()
    return this.prisma.userPermission.findMany({
      where: {
        organizationId,
        userId,
        deletedAt: null,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
    })
  }
}
