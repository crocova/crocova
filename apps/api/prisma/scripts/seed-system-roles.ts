/**
 * Seed System Roles Migration Script
 *
 * Seeds the 3 system roles (Admin, Recruiter, Viewer) to all existing
 * organizations. This script is idempotent - it skips organizations
 * that already have the roles.
 *
 * Usage: pnpm seed:system-roles
 */

import { PermissionAction, PermissionResource, Prisma, PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

// Permission rule interface matching the application's type
interface PermissionRule {
  action: PermissionAction
  resource: PermissionResource
  conditions?: Record<string, unknown> | null
  fields?: string[]
  inverted: boolean
}

// Admin permissions - Full access to all organization resources
const ADMIN_PERMISSIONS: PermissionRule[] = [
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

// Viewer permissions - Read-only access
const VIEWER_PERMISSIONS: PermissionRule[] = [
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
  {
    action: PermissionAction.READ,
    resource: PermissionResource.INTERVIEWER_POOL,
    inverted: false,
  },
  { action: PermissionAction.READ, resource: PermissionResource.CAREER_PAGE, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.REPORT, inverted: false },
]

// Recruiter permissions
const RECRUITER_PERMISSIONS: PermissionRule[] = [
  { action: PermissionAction.MANAGE, resource: PermissionResource.JOB_POSTING, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.APPLICATION, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.APPLICANT, inverted: false },
  { action: PermissionAction.MANAGE, resource: PermissionResource.JOURNEY, inverted: false },
  { action: PermissionAction.CREATE, resource: PermissionResource.INTERVIEW, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.INTERVIEW, inverted: false },
  { action: PermissionAction.UPDATE, resource: PermissionResource.INTERVIEW, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.EMAIL_TEMPLATE, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.CAREER_PAGE, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.REPORT, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.TEAM, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.TEAM_MEMBER, inverted: false },
  { action: PermissionAction.READ, resource: PermissionResource.DEPARTMENT, inverted: false },
  {
    action: PermissionAction.READ,
    resource: PermissionResource.INTERVIEWER_POOL,
    inverted: false,
  },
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
]

// System roles to seed
const SYSTEM_ROLES = [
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

async function seedSystemRolesForOrganization(organizationId: string): Promise<number> {
  let rolesCreated = 0

  for (const roleDefinition of SYSTEM_ROLES) {
    // Check if role already exists
    const existing = await prisma.customRole.findFirst({
      where: {
        organizationId,
        name: roleDefinition.name,
        deletedAt: null,
      },
    })

    if (existing) {
      continue
    }

    // Create role with permissions in a transaction
    await prisma.$transaction(async (tx) => {
      const role = await tx.customRole.create({
        data: {
          organizationId,
          name: roleDefinition.name,
          description: roleDefinition.description,
          isSystem: roleDefinition.isSystem,
          color: roleDefinition.color,
        },
      })

      for (const perm of roleDefinition.permissions) {
        await tx.rolePermission.create({
          data: {
            roleId: role.id,
            action: perm.action,
            resource: perm.resource,
            conditions: (perm.conditions as Prisma.InputJsonValue) ?? Prisma.JsonNull,
            fields: perm.fields ?? [],
            inverted: perm.inverted,
          },
        })
      }
    })

    rolesCreated++
  }

  return rolesCreated
}

/**
 * Add ROLE permission to existing Admin roles that don't already have it.
 */
async function addRolePermissionToExistingRoles(): Promise<number> {
  const rolesToUpdate = ["Admin"]
  let permissionsAdded = 0

  // Find all system roles with these names across all organizations
  const roles = await prisma.customRole.findMany({
    where: {
      name: { in: rolesToUpdate },
      isSystem: true,
      deletedAt: null,
    },
    include: {
      permissions: true,
    },
  })

  for (const role of roles) {
    // Check if ROLE permission already exists
    const hasRolePermission = role.permissions.some(
      (p) => p.resource === PermissionResource.ROLE && p.action === PermissionAction.MANAGE
    )

    if (!hasRolePermission) {
      await prisma.rolePermission.create({
        data: {
          roleId: role.id,
          action: PermissionAction.MANAGE,
          resource: PermissionResource.ROLE,
          inverted: false,
        },
      })
      permissionsAdded++
    }
  }

  return permissionsAdded
}

async function seedSystemRoles(): Promise<void> {
  console.log("🔧 Seeding system roles for all organizations...\n")
  console.log("=".repeat(60))

  // Get all organizations
  const organizations = await prisma.organization.findMany({
    where: { deletedAt: null },
    select: { id: true, name: true },
  })

  console.log(`Found ${organizations.length} organization(s)\n`)

  let totalRolesCreated = 0
  let orgsUpdated = 0

  for (const org of organizations) {
    try {
      const rolesCreated = await seedSystemRolesForOrganization(org.id)

      if (rolesCreated > 0) {
        console.log(`✅ ${org.name}: Created ${rolesCreated} new role(s)`)
        totalRolesCreated += rolesCreated
        orgsUpdated++
      } else {
        console.log(`⏭️  ${org.name}: All roles already exist`)
      }
    } catch (error) {
      console.log(
        `❌ ${org.name}: Error - ${error instanceof Error ? error.message : String(error)}`
      )
    }
  }

  // Add ROLE permission to existing Admin roles
  console.log("\n" + "-".repeat(60))
  console.log("Adding ROLE permission to existing Admin roles...")
  const permissionsAdded = await addRolePermissionToExistingRoles()
  console.log(`Added ROLE permission to ${permissionsAdded} role(s)`)

  console.log("\n" + "=".repeat(60))
  await prisma.$disconnect()

  console.log(`\n✅ Migration complete!`)
  console.log(`   Organizations updated: ${orgsUpdated}`)
  console.log(`   Total roles created: ${totalRolesCreated}`)
  console.log(`   ROLE permissions added: ${permissionsAdded}\n`)
}

seedSystemRoles().catch((error) => {
  console.error("Fatal error:", error)
  process.exit(1)
})
