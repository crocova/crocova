import { OrganizationRole, PermissionAction, PermissionResource } from "@prisma/client"

import { PermissionRule } from "../types/permission.types"

/**
 * System role definition with explicit permissions.
 */
export type SystemRoleDefinition = {
  name: string
  description: string
  isSystem: true
  color: string
  permissions: PermissionRule[]
}

/**
 * Admin role permissions - Full access to all organization resources.
 */
export const ADMIN_PERMISSIONS: PermissionRule[] = [
  {
    action: PermissionAction.MANAGE,
    resource: PermissionResource.ORGANIZATION_SETTINGS,
    inverted: false,
  },
  {
    action: PermissionAction.MANAGE,
    resource: PermissionResource.ORGANIZATION_MEMBER,
    inverted: false,
  },
  { action: PermissionAction.MANAGE, resource: PermissionResource.JOB_POSTING, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.APPLICATION, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.APPLICANT, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.EMAIL_TEMPLATE, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.JOURNEY, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.TEAM, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.TEAM_MEMBER, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.DEPARTMENT, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.INTERVIEW, inverted: false },
  {
    action: PermissionAction.MANAGE,
    resource: PermissionResource.INTERVIEWER_POOL,
    inverted: false,
  },
  { action: PermissionAction.MANAGE, resource: PermissionResource.CAREER_PAGE, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.REPORT, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.ROLE, inverted: false },
]

/**
 * Viewer role permissions - Read-only access.
 */
export const VIEWER_PERMISSIONS: PermissionRule[] = [
  {
    action: PermissionAction.READ,
    resource: PermissionResource.ORGANIZATION_SETTINGS,
    inverted: false,
  },
  {
    action: PermissionAction.READ,
    resource: PermissionResource.ORGANIZATION_MEMBER,
    inverted: false,
  },
  { action: PermissionAction.READ, resource: PermissionResource.JOB_POSTING, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.APPLICATION, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.APPLICANT, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.EMAIL_TEMPLATE, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.JOURNEY, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.TEAM, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.TEAM_MEMBER, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.DEPARTMENT, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.INTERVIEW, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.INTERVIEWER_POOL, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.CAREER_PAGE, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.REPORT, inverted: false },
]

/**
 * Recruiter role permissions.
 * Can manage job postings, applications, and recruitment workflows.
 */
export const RECRUITER_PERMISSIONS: PermissionRule[] = [
  // Job Postings - Full control
  { action: PermissionAction.MANAGE, resource: PermissionResource.JOB_POSTING, inverted: false },
  // Applications - Full control
  { action: PermissionAction.MANAGE, resource: PermissionResource.APPLICATION, inverted: false },
  // Applicants - Full control
  { action: PermissionAction.MANAGE, resource: PermissionResource.APPLICANT, inverted: false },
  // Journeys - Full control
  { action: PermissionAction.MANAGE, resource: PermissionResource.JOURNEY, inverted: false },
  // Interviews - Create, read, update (no DELETE)
  { action: PermissionAction.CREATE, resource: PermissionResource.INTERVIEW, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.INTERVIEW, inverted: false },
  { action: PermissionAction.UPDATE, resource: PermissionResource.INTERVIEW, inverted: false },
  // Email Templates - Read only
  { action: PermissionAction.READ, resource: PermissionResource.EMAIL_TEMPLATE, inverted: false },
  // Career Page - Read only
  { action: PermissionAction.READ, resource: PermissionResource.CAREER_PAGE, inverted: false },
  // Reports - Read only
  { action: PermissionAction.READ, resource: PermissionResource.REPORT, inverted: false },
  // Teams - Read only
  { action: PermissionAction.READ, resource: PermissionResource.TEAM, inverted: false },
  // Team Members - Read only
  { action: PermissionAction.READ, resource: PermissionResource.TEAM_MEMBER, inverted: false },
  // Departments - Read only
  { action: PermissionAction.READ, resource: PermissionResource.DEPARTMENT, inverted: false },
  // Interviewer Pools - Read only
  {
    action: PermissionAction.READ,
    resource: PermissionResource.INTERVIEWER_POOL,
    inverted: false,
  },
  // Organization Settings - Read only
  {
    action: PermissionAction.READ,
    resource: PermissionResource.ORGANIZATION_SETTINGS,
    inverted: false,
  },
  // Organization Members - Read only
  {
    action: PermissionAction.READ,
    resource: PermissionResource.ORGANIZATION_MEMBER,
    inverted: false,
  },
]

/**
 * System role definitions to be seeded in each organization.
 */
export const SYSTEM_ROLES: SystemRoleDefinition[] = [
  {
    name: "Admin",
    description: "Full access to all organization resources and settings",
    isSystem: true,
    color: "#3B82F6", // Blue
    permissions: ADMIN_PERMISSIONS,
  },
  {
    name: "Recruiter",
    description: "Can manage job postings, applications, and recruitment workflows",
    isSystem: true,
    color: "#EC4899", // Pink
    permissions: RECRUITER_PERMISSIONS,
  },
  {
    name: "Viewer",
    description: "Read-only access to organization resources",
    isSystem: true,
    color: "#6B7280", // Gray
    permissions: VIEWER_PERMISSIONS,
  },
]

/**
 * Available permission resources for UI display
 */
export const PERMISSION_RESOURCES = [
  {
    value: PermissionResource.JOB_POSTING,
    label: "Job Postings",
    description: "Job posting management",
  },
  {
    value: PermissionResource.APPLICATION,
    label: "Applications",
    description: "Application management",
  },
  { value: PermissionResource.APPLICANT, label: "Applicants", description: "Applicant profiles" },
  {
    value: PermissionResource.EMAIL_TEMPLATE,
    label: "Email Templates",
    description: "Email template management",
  },
  { value: PermissionResource.JOURNEY, label: "Journeys", description: "Automation workflows" },
  { value: PermissionResource.TEAM, label: "Teams", description: "Team management" },
  {
    value: PermissionResource.TEAM_MEMBER,
    label: "Team Members",
    description: "Team member management",
  },
  {
    value: PermissionResource.ORGANIZATION_MEMBER,
    label: "Organization Members",
    description: "Member management",
  },
  {
    value: PermissionResource.ORGANIZATION_SETTINGS,
    label: "Organization Settings",
    description: "Organization configuration",
  },
  {
    value: PermissionResource.DEPARTMENT,
    label: "Departments",
    description: "Department management",
  },
  { value: PermissionResource.INTERVIEW, label: "Interviews", description: "Interview scheduling" },
  {
    value: PermissionResource.INTERVIEWER_POOL,
    label: "Interviewer Pools",
    description: "Interviewer pool management",
  },
  {
    value: PermissionResource.CAREER_PAGE,
    label: "Career Page",
    description: "Career page configuration",
  },
  { value: PermissionResource.REPORT, label: "Reports", description: "Analytics and reporting" },
  { value: PermissionResource.ROLE, label: "Roles", description: "Role and permission management" },
]

/**
 * Default permission matrix for organization roles.
 * Maps OrganizationRole to permission arrays for CASL ability resolution.
 */
export const DEFAULT_ROLE_PERMISSIONS: Record<OrganizationRole, PermissionRule[]> = {
  OWNER: ADMIN_PERMISSIONS, // Map to Admin
  ADMIN: ADMIN_PERMISSIONS,
  MEMBER: RECRUITER_PERMISSIONS, // Map to Recruiter
  VIEWER: VIEWER_PERMISSIONS,
}
