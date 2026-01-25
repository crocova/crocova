/**
 * Role types for the frontend application.
 * These types match the DTOs returned by the roles API endpoints.
 */

export type PermissionAction =
  | "CREATE"
  | "READ"
  | "UPDATE"
  | "DELETE"
  | "PUBLISH"
  | "ARCHIVE"
  | "MANAGE"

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

export interface RolePermissionDto {
  readonly id: string
  readonly action: PermissionAction
  readonly resource: PermissionResource
  readonly conditions: Record<string, unknown> | null
  readonly fields: string[]
  readonly inverted: boolean
}

export interface RoleDto {
  readonly id: string
  readonly organizationId: string
  readonly name: string
  readonly description: string | null
  readonly isSystem: boolean
  readonly isDefault: boolean
  readonly color: string | null
  readonly createdAt: string
  readonly updatedAt: string
}

export interface RoleWithMemberCountDto extends RoleDto {
  readonly memberCount: number
}

export interface RoleWithPermissionsDto extends RoleDto {
  readonly permissions: RolePermissionDto[]
}

export interface CreateRoleDto {
  readonly name: string
  readonly description?: string
  readonly isDefault?: boolean
  readonly color?: string
  readonly permissions?: CreateRolePermissionDto[]
}

export interface CreateRolePermissionDto {
  readonly action: PermissionAction
  readonly resource: PermissionResource
  readonly conditions?: Record<string, unknown>
  readonly fields?: string[]
  readonly inverted?: boolean
}

export interface UpdateRoleDto {
  readonly name?: string
  readonly description?: string
  readonly isDefault?: boolean
  readonly color?: string
}

export interface PermissionResourceInfo {
  readonly value: PermissionResource
  readonly label: string
  readonly description: string
}

export interface PermissionActionInfo {
  readonly value: PermissionAction
  readonly label: string
  readonly description: string
}
