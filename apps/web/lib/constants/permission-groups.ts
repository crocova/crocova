import type { PermissionResource } from "@/types/role"

/**
 * Permission group definition for organizing resources in the UI.
 */
export interface PermissionGroup {
  readonly id: string
  readonly labelKey: string
  readonly resources: PermissionResource[]
}

/**
 * Permission groups for organizing resources in the role form UI.
 * Resources are grouped by functional area for better UX.
 */
export const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    id: "organization",
    labelKey: "rolesManagement.groups.organization",
    resources: [
      "ORGANIZATION_SETTINGS",
      "ORGANIZATION_MEMBER",
      "TEAM",
      "TEAM_MEMBER",
      "DEPARTMENT",
    ],
  },
  {
    id: "recruitment",
    labelKey: "rolesManagement.groups.recruitment",
    resources: ["JOB_POSTING", "APPLICATION", "APPLICANT", "INTERVIEW", "INTERVIEWER_POOL"],
  },
  {
    id: "automation",
    labelKey: "rolesManagement.groups.automation",
    resources: ["JOURNEY", "EMAIL_TEMPLATE"],
  },
  {
    id: "branding",
    labelKey: "rolesManagement.groups.branding",
    resources: ["CAREER_PAGE", "REPORT"],
  },
  {
    id: "access",
    labelKey: "rolesManagement.groups.access",
    resources: ["ROLE"],
  },
]

/**
 * Get the group for a given resource.
 */
export function getResourceGroup(resource: PermissionResource): PermissionGroup | undefined {
  return PERMISSION_GROUPS.find((group) => group.resources.includes(resource))
}

/**
 * Get all resources in a flat ordered list based on groups.
 */
export function getOrderedResources(): PermissionResource[] {
  return PERMISSION_GROUPS.flatMap((group) => group.resources)
}
