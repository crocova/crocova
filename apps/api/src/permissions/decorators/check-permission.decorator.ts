import { SetMetadata } from "@nestjs/common"

import { AppSubjects } from "../casl-ability.factory"
import { AppActions, PermissionCheckMetadata } from "../types/permission.types"

export const PERMISSION_CHECK_KEY = "permission_check"
export const SKIP_PERMISSION_CHECK_KEY = "skip_permission_check"

/**
 * Decorator to specify required permissions for a route.
 *
 * @example
 * // Single permission check
 * @CheckPermission('read', 'JobPosting')
 *
 * // Multiple actions (OR logic - user needs at least one)
 * @CheckPermission(['create', 'update'], 'JobPosting')
 *
 * // Field-level permission
 * @CheckPermission('read', 'Application', 'salary')
 */
export function CheckPermission(
  action: AppActions | AppActions[],
  subject: Exclude<AppSubjects, "all">,
  field?: string
): MethodDecorator {
  const actions = Array.isArray(action) ? action : [action]
  const metadata: PermissionCheckMetadata[] = actions.map((a) => ({
    action: a,
    subject,
    field,
  }))
  return SetMetadata(PERMISSION_CHECK_KEY, metadata)
}
