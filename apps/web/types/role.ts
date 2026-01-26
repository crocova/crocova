/**
 * Role types for the frontend application.
 * These types match the DTOs returned by the roles API endpoints.
 */

export type PermissionResource =
  | "JOB_POSTING"
  | "APPLICATION"
  | "APPLICANT"
  | "EMAIL_TEMPLATE"
  | "JOURNEY"
  | "TEAM"
  | "TEAM_MEMBER"
  | "ORGANIZATION_MEMBER"
  | "ORGANIZATION_SETTINGS"
  | "DEPARTMENT"
  | "INTERVIEW"
  | "INTERVIEWER_POOL"
  | "CAREER_PAGE"
  | "REPORT"
  | "ROLE"

/**
 * Simplified permission levels for the Viewer/Manager model.
 * - NONE: No access to the resource
 * - VIEWER: Read-only access
 * - MANAGER: Full access (all actions)
 */
export type PermissionLevel = "NONE" | "VIEWER" | "MANAGER"

/**
 * Simplified resource permission for the new Viewer/Manager model.
 */
export interface ResourcePermission {
  readonly resource: PermissionResource
  readonly level: PermissionLevel
}

export interface RoleDto {
  readonly id: string
  readonly organizationId: string
  readonly name: string
  readonly description: string | null
  readonly isSystem: boolean
  readonly color: string | null
  readonly createdAt: string
  readonly updatedAt: string
}

export interface RoleWithMemberCountDto extends RoleDto {
  readonly memberCount: number
}

export interface RoleWithPermissionsDto extends RoleDto {
  readonly resourcePermissions: ResourcePermission[]
}

export interface CreateRoleDto {
  readonly name: string
  readonly description?: string
  readonly color?: string
  /** Simplified permissions using the Viewer/Manager model */
  readonly resourcePermissions?: ResourcePermission[]
}

export interface UpdateRoleDto {
  readonly name?: string
  readonly description?: string
  readonly color?: string
}

export interface RolesListResponseDto {
  readonly data: RoleWithMemberCountDto[]
  readonly meta: {
    readonly page: number
    readonly limit: number
    readonly total: number
    readonly totalPages: number
    readonly hasNextPage: boolean
    readonly hasPreviousPage: boolean
    readonly unfilteredTotal?: number
  }
}

export interface PermissionResourceInfo {
  readonly value: PermissionResource
  readonly label: string
  readonly description: string
}

/**
 * Role option for dropdown selection (invitation flow).
 */
export interface RoleSelectOption {
  readonly id: string
  readonly name: string
  readonly description: string | null
  readonly color: string | null
}

/**
 * Effective permission for a user.
 */
export interface EffectivePermission {
  readonly resource: string
  readonly action: string
  readonly allowed: boolean
  readonly source: "role" | "custom_role" | "user_override"
}

/**
 * Permission audit event.
 */
export interface PermissionEventDto {
  readonly id: string
  readonly action: string
  readonly targetType: string
  readonly targetId: string
  readonly userId: string
  readonly changes: Record<string, unknown> | null
  readonly createdAt: string
}

export interface PermissionEventsResponse {
  readonly events: PermissionEventDto[]
  readonly total: number
}
