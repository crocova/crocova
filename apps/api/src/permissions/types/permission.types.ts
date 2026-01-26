import { PermissionAction, PermissionResource } from "@prisma/client"

import { AppSubjects, CaslAbility } from "../casl-ability.factory"

// Re-export types from factory and Prisma enums
export type { CaslAbility, AppSubjects }
export { PermissionAction, PermissionResource }

// CASL action types - using the database enum values
export type AppActions = "create" | "read" | "update" | "delete" | "publish" | "archive" | "manage"

// Interface for permission data from database or constants
export interface PermissionRule {
  action: PermissionAction
  resource: PermissionResource
  conditions?: Record<string, unknown> | null
  fields?: string[]
  inverted: boolean
}

// Interface for the context needed to build abilities
export interface AbilityContext {
  userId: string
  organizationId: string
  membership: {
    id: string
    role: string
    customRoleId: string | null
  } | null
}

// Map database enum to CASL action
export function mapActionToAbility(action: PermissionAction): AppActions {
  const actionMap: Record<PermissionAction, AppActions> = {
    CREATE: "create",
    READ: "read",
    UPDATE: "update",
    DELETE: "delete",
    PUBLISH: "publish",
    ARCHIVE: "archive",
    MANAGE: "manage",
  }
  return actionMap[action]
}

// Map database resource to CASL subject
export function mapResourceToSubject(resource: PermissionResource): Exclude<AppSubjects, "all"> {
  const resourceMap: Record<PermissionResource, Exclude<AppSubjects, "all">> = {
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
  return resourceMap[resource]
}

// Permission check metadata
export interface PermissionCheckMetadata {
  action: AppActions
  subject: Exclude<AppSubjects, "all">
  field?: string
}
