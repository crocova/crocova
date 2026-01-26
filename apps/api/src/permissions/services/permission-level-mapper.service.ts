import { Injectable } from "@nestjs/common"

// Use types from permission.types.ts instead of direct Prisma imports
import { PermissionAction, PermissionResource } from "../types/permission.types"

/**
 * Permission levels for simplified role management.
 * - NONE: No access to the resource
 * - VIEWER: Read-only access (READ action only)
 * - MANAGER: Full access (all actions via MANAGE)
 */
export enum PermissionLevel {
  NONE = "NONE",
  VIEWER = "VIEWER",
  MANAGER = "MANAGER",
}

/**
 * Input structure for simplified resource permissions.
 */
export interface ResourcePermissionInput {
  resource: PermissionResource
  level: PermissionLevel
}

/**
 * Output structure for expanded permissions.
 */
export interface ExpandedPermission {
  resource: PermissionResource
  action: PermissionAction
  inverted: boolean
}

/**
 * Service for mapping between simplified permission levels and granular permissions.
 *
 * This service provides the abstraction layer that allows the UI to work with
 * simple None/Viewer/Manager levels while the database stores granular permissions.
 */
@Injectable()
export class PermissionLevelMapperService {
  /**
   * All possible actions that a Manager has access to.
   * When collapsing permissions, having any of these (except READ) indicates Manager level.
   */
  private readonly WRITE_ACTIONS: PermissionAction[] = [
    PermissionAction.CREATE,
    PermissionAction.UPDATE,
    PermissionAction.DELETE,
    PermissionAction.PUBLISH,
    PermissionAction.ARCHIVE,
  ]

  /**
   * Expand a simplified permission level to granular permissions.
   *
   * @param resource The resource to create permissions for
   * @param level The simplified permission level
   * @returns Array of expanded permissions
   *
   * Mapping:
   * - NONE: Empty array (no permissions)
   * - VIEWER: Single READ permission
   * - MANAGER: Single MANAGE permission (encompasses all actions in CASL)
   */
  expandLevel(resource: PermissionResource, level: PermissionLevel): ExpandedPermission[] {
    if (level === PermissionLevel.NONE) {
      return []
    }

    if (level === PermissionLevel.VIEWER) {
      return [{ resource, action: PermissionAction.READ, inverted: false }]
    }

    // Manager: return MANAGE action which encompasses all actions in CASL
    return [{ resource, action: PermissionAction.MANAGE, inverted: false }]
  }

  /**
   * Expand an array of resource permissions to granular permissions.
   *
   * @param resourcePermissions Array of simplified resource permissions
   * @returns Array of expanded permissions ready for database storage
   */
  expandAll(resourcePermissions: ResourcePermissionInput[]): ExpandedPermission[] {
    return resourcePermissions.flatMap((rp) => this.expandLevel(rp.resource, rp.level))
  }

  /**
   * Collapse granular permissions for a specific resource to a simplified level.
   *
   * @param resource The resource to check
   * @param permissions Array of all permissions (will be filtered by resource)
   * @returns The simplified permission level
   *
   * Collapse logic:
   * 1. Filter permissions for the given resource (excluding inverted/deny rules)
   * 2. If no permissions exist -> NONE
   * 3. If MANAGE exists -> MANAGER
   * 4. If any write action exists (CREATE, UPDATE, DELETE, PUBLISH, ARCHIVE) -> MANAGER
   * 5. If only READ exists -> VIEWER
   * 6. Otherwise -> NONE
   *
   * Key principle: Partial write permissions are upgraded to Manager to prevent
   * accidental access loss during migration.
   */
  collapseToLevel(
    resource: PermissionResource,
    permissions: Array<{
      action: PermissionAction
      resource: PermissionResource
      inverted?: boolean
    }>
  ): PermissionLevel {
    // Filter to only non-inverted permissions for this resource
    const resourcePerms = permissions.filter((p) => p.resource === resource && !p.inverted)

    if (resourcePerms.length === 0) {
      return PermissionLevel.NONE
    }

    // Has MANAGE = Manager (full access)
    if (resourcePerms.some((p) => p.action === PermissionAction.MANAGE)) {
      return PermissionLevel.MANAGER
    }

    // Has any write action = Manager (preserve access, don't downgrade)
    if (resourcePerms.some((p) => this.WRITE_ACTIONS.includes(p.action))) {
      return PermissionLevel.MANAGER
    }

    // Only READ = Viewer
    if (resourcePerms.some((p) => p.action === PermissionAction.READ)) {
      return PermissionLevel.VIEWER
    }

    return PermissionLevel.NONE
  }

  /**
   * Collapse all permissions to simplified resource permission format.
   *
   * @param permissions Array of granular permissions
   * @returns Array of resource permissions with levels
   */
  collapseAll(
    permissions: Array<{
      action: PermissionAction
      resource: PermissionResource
      inverted?: boolean
    }>
  ): ResourcePermissionInput[] {
    // Get all resources from the enum
    const allResources = Object.values(PermissionResource)

    return allResources.map((resource) => ({
      resource,
      level: this.collapseToLevel(resource, permissions),
    }))
  }
}
