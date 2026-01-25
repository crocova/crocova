import { OrganizationRole, PermissionAction, PermissionResource } from "@prisma/client"

import { PermissionRule } from "../types/permission.types"

/**
 * Default permission matrix for organization roles.
 * These permissions are applied when a user's membership role is used
 * (before custom role permissions are considered).
 */
export const DEFAULT_ROLE_PERMISSIONS: Record<OrganizationRole, PermissionRule[]> = {
  OWNER: [
    // Organization Settings - Full control
    {
      action: PermissionAction.MANAGE,
      resource: PermissionResource.ORGANIZATION_SETTINGS,
      inverted: false,
    },
    // Organization Members - Full control
    {
      action: PermissionAction.MANAGE,
      resource: PermissionResource.ORGANIZATION_MEMBER,
      inverted: false,
    },
    // Job Postings - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.JOB_POSTING, inverted: false },
    // Applications - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.APPLICATION, inverted: false },
    // Applicants - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.APPLICANT, inverted: false },
    // Email Templates - Full control
    {
      action: PermissionAction.MANAGE,
      resource: PermissionResource.EMAIL_TEMPLATE,
      inverted: false,
    },
    // Journeys - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.JOURNEY, inverted: false },
    // Teams - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.TEAM, inverted: false },
    // Team Members - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.TEAM_MEMBER, inverted: false },
    // Departments - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.DEPARTMENT, inverted: false },
    // Interviews - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.INTERVIEW, inverted: false },
    // Interviewer Pools - Full control
    {
      action: PermissionAction.MANAGE,
      resource: PermissionResource.INTERVIEWER_POOL,
      inverted: false,
    },
    // Career Page - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.CAREER_PAGE, inverted: false },
    // Reports - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.REPORT, inverted: false },
  ],

  ADMIN: [
    // Organization Settings - Update and read
    {
      action: PermissionAction.UPDATE,
      resource: PermissionResource.ORGANIZATION_SETTINGS,
      inverted: false,
    },
    {
      action: PermissionAction.READ,
      resource: PermissionResource.ORGANIZATION_SETTINGS,
      inverted: false,
    },
    // Organization Members - Full control
    {
      action: PermissionAction.MANAGE,
      resource: PermissionResource.ORGANIZATION_MEMBER,
      inverted: false,
    },
    // Job Postings - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.JOB_POSTING, inverted: false },
    // Applications - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.APPLICATION, inverted: false },
    // Applicants - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.APPLICANT, inverted: false },
    // Email Templates - Full control
    {
      action: PermissionAction.MANAGE,
      resource: PermissionResource.EMAIL_TEMPLATE,
      inverted: false,
    },
    // Journeys - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.JOURNEY, inverted: false },
    // Teams - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.TEAM, inverted: false },
    // Team Members - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.TEAM_MEMBER, inverted: false },
    // Departments - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.DEPARTMENT, inverted: false },
    // Interviews - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.INTERVIEW, inverted: false },
    // Interviewer Pools - Full control
    {
      action: PermissionAction.MANAGE,
      resource: PermissionResource.INTERVIEWER_POOL,
      inverted: false,
    },
    // Career Page - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.CAREER_PAGE, inverted: false },
    // Reports - Full control
    { action: PermissionAction.MANAGE, resource: PermissionResource.REPORT, inverted: false },
  ],

  MEMBER: [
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
    // Job Postings - Create, read, update (own)
    { action: PermissionAction.CREATE, resource: PermissionResource.JOB_POSTING, inverted: false },
    { action: PermissionAction.READ, resource: PermissionResource.JOB_POSTING, inverted: false },
    { action: PermissionAction.UPDATE, resource: PermissionResource.JOB_POSTING, inverted: false },
    // Job Posting (own) - Can delete own job postings
    {
      action: PermissionAction.DELETE,
      resource: PermissionResource.JOB_POSTING,
      conditions: { createdById: "${user.id}" },
      inverted: false,
    },
    // Applications - Read and update
    { action: PermissionAction.READ, resource: PermissionResource.APPLICATION, inverted: false },
    { action: PermissionAction.UPDATE, resource: PermissionResource.APPLICATION, inverted: false },
    // Applicants - Read and update
    { action: PermissionAction.READ, resource: PermissionResource.APPLICANT, inverted: false },
    { action: PermissionAction.UPDATE, resource: PermissionResource.APPLICANT, inverted: false },
    // Email Templates - Read only
    { action: PermissionAction.READ, resource: PermissionResource.EMAIL_TEMPLATE, inverted: false },
    // Journeys - Create, read, update
    { action: PermissionAction.CREATE, resource: PermissionResource.JOURNEY, inverted: false },
    { action: PermissionAction.READ, resource: PermissionResource.JOURNEY, inverted: false },
    { action: PermissionAction.UPDATE, resource: PermissionResource.JOURNEY, inverted: false },
    // Teams - Read only
    { action: PermissionAction.READ, resource: PermissionResource.TEAM, inverted: false },
    // Team Members - Read only
    { action: PermissionAction.READ, resource: PermissionResource.TEAM_MEMBER, inverted: false },
    // Departments - Read only
    { action: PermissionAction.READ, resource: PermissionResource.DEPARTMENT, inverted: false },
    // Interviews - Create, read, update
    { action: PermissionAction.CREATE, resource: PermissionResource.INTERVIEW, inverted: false },
    { action: PermissionAction.READ, resource: PermissionResource.INTERVIEW, inverted: false },
    { action: PermissionAction.UPDATE, resource: PermissionResource.INTERVIEW, inverted: false },
    // Interviewer Pools - Read only
    {
      action: PermissionAction.READ,
      resource: PermissionResource.INTERVIEWER_POOL,
      inverted: false,
    },
    // Career Page - Read only
    { action: PermissionAction.READ, resource: PermissionResource.CAREER_PAGE, inverted: false },
    // Reports - Read only
    { action: PermissionAction.READ, resource: PermissionResource.REPORT, inverted: false },
  ],

  VIEWER: [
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
    // Job Postings - Read only
    { action: PermissionAction.READ, resource: PermissionResource.JOB_POSTING, inverted: false },
    // Applications - Read only
    { action: PermissionAction.READ, resource: PermissionResource.APPLICATION, inverted: false },
    // Applicants - Read only
    { action: PermissionAction.READ, resource: PermissionResource.APPLICANT, inverted: false },
    // Email Templates - Read only
    { action: PermissionAction.READ, resource: PermissionResource.EMAIL_TEMPLATE, inverted: false },
    // Journeys - Read only
    { action: PermissionAction.READ, resource: PermissionResource.JOURNEY, inverted: false },
    // Teams - Read only
    { action: PermissionAction.READ, resource: PermissionResource.TEAM, inverted: false },
    // Team Members - Read only
    { action: PermissionAction.READ, resource: PermissionResource.TEAM_MEMBER, inverted: false },
    // Departments - Read only
    { action: PermissionAction.READ, resource: PermissionResource.DEPARTMENT, inverted: false },
    // Interviews - Read only
    { action: PermissionAction.READ, resource: PermissionResource.INTERVIEW, inverted: false },
    // Interviewer Pools - Read only
    {
      action: PermissionAction.READ,
      resource: PermissionResource.INTERVIEWER_POOL,
      inverted: false,
    },
    // Career Page - Read only
    { action: PermissionAction.READ, resource: PermissionResource.CAREER_PAGE, inverted: false },
    // Reports - Read only
    { action: PermissionAction.READ, resource: PermissionResource.REPORT, inverted: false },
  ],
}

/**
 * System role definitions to be seeded in each organization.
 * These map to the existing OrganizationRole enum values.
 */
export const SYSTEM_ROLES = [
  {
    name: "Owner",
    description: "Full access to all organization resources and settings",
    isSystem: true,
    isDefault: false,
    color: "#8B5CF6", // Purple
    mappedRole: OrganizationRole.OWNER,
  },
  {
    name: "Admin",
    description: "Can manage most organization resources except ownership settings",
    isSystem: true,
    isDefault: false,
    color: "#3B82F6", // Blue
    mappedRole: OrganizationRole.ADMIN,
  },
  {
    name: "Member",
    description: "Can create and manage job postings, applications, and journeys",
    isSystem: true,
    isDefault: true, // New members get this role by default
    color: "#10B981", // Green
    mappedRole: OrganizationRole.MEMBER,
  },
  {
    name: "Viewer",
    description: "Read-only access to organization resources",
    isSystem: true,
    isDefault: false,
    color: "#6B7280", // Gray
    mappedRole: OrganizationRole.VIEWER,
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
]

/**
 * Available permission actions for UI display
 */
export const PERMISSION_ACTIONS = [
  { value: PermissionAction.CREATE, label: "Create", description: "Create new resources" },
  { value: PermissionAction.READ, label: "Read", description: "View resources" },
  { value: PermissionAction.UPDATE, label: "Update", description: "Edit existing resources" },
  { value: PermissionAction.DELETE, label: "Delete", description: "Remove resources" },
  {
    value: PermissionAction.PUBLISH,
    label: "Publish",
    description: "Publish resources (job postings)",
  },
  { value: PermissionAction.ARCHIVE, label: "Archive", description: "Archive resources" },
  { value: PermissionAction.MANAGE, label: "Manage", description: "Full control over resources" },
]
