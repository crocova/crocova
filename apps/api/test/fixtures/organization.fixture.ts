import { MemberStatus, OrganizationPlan, OrganizationStatus, Prisma } from "@prisma/client"

import { generateId } from "../../src/common/utils"
import { SYSTEM_ROLES } from "../../src/permissions/constants/default-permissions"
import { getTestPrismaClient } from "../utils/test-prisma"
import { ensureTestCountryFixture } from "./location.fixture"
import { createUserFixture } from "./user.fixture"

// Define the include clause for type inference
const organizationWithOwnerAndMembers = {
  owner: true,
  members: {
    include: {
      user: true,
    },
  },
} satisfies Prisma.OrganizationInclude

export type OrganizationWithOwnerAndMembers = Prisma.OrganizationGetPayload<{
  include: typeof organizationWithOwnerAndMembers
}>

export interface CreateOrganizationFixtureInput {
  name?: string
  slug?: string
  description?: string
  ownerId?: string
  plan?: OrganizationPlan
  status?: OrganizationStatus
}

/**
 * Seed system roles (Admin, Recruiter, Viewer) for an organization in the test database.
 * Returns a map of role name → role id.
 */
export async function seedSystemRolesFixture(
  organizationId: string
): Promise<Record<string, string>> {
  const prisma = getTestPrismaClient()
  const roleMap: Record<string, string> = {}

  for (const systemRole of SYSTEM_ROLES) {
    const existing = await prisma.customRole.findFirst({
      where: { organizationId, name: systemRole.name, deletedAt: null },
    })
    if (existing) {
      roleMap[systemRole.name] = existing.id
      continue
    }

    const roleId = generateId()
    await prisma.customRole.create({
      data: {
        id: roleId,
        organizationId,
        name: systemRole.name,
        description: systemRole.description,
        isSystem: true,
        color: systemRole.color,
        isDefault: systemRole.name === "Recruiter",
        permissions: {
          create: systemRole.permissions.map((p) => ({
            id: generateId(),
            action: p.action,
            resource: p.resource,
            inverted: p.inverted,
            conditions: (p.conditions as object) ?? undefined,
            fields: p.fields ?? [],
          })),
        },
      },
    })
    roleMap[systemRole.name] = roleId
  }

  return roleMap
}

/**
 * Create an organization in the test database.
 * Seeds system roles and assigns the Admin role to the owner member.
 */
export async function createOrganizationFixture(
  input: CreateOrganizationFixtureInput = {}
): Promise<OrganizationWithOwnerAndMembers> {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

  // Ensure test country exists
  const testCountry = await ensureTestCountryFixture()

  // Create owner if not provided
  let ownerId = input.ownerId
  if (!ownerId) {
    const owner = await createUserFixture()
    ownerId = owner.id
  }

  const orgId = generateId()
  const slug = input.slug ?? `test-org-${uniqueSuffix}`

  await prisma.organization.create({
    data: {
      id: orgId,
      name: input.name ?? `Test Organization ${uniqueSuffix}`,
      slug,
      description: input.description ?? "Test organization for E2E tests",
      owner: {
        connect: { id: ownerId },
      },
      country: {
        connect: { id: testCountry.id },
      },
      plan: input.plan ?? OrganizationPlan.FREE,
      status: input.status ?? OrganizationStatus.ACTIVE,
      settings: {},
      // Automatically add owner as member
      members: {
        create: {
          id: generateId(),
          userId: ownerId,
          status: MemberStatus.ACTIVE,
        },
      },
    },
  })

  // Seed system roles and assign Admin to the owner
  const roleMap = await seedSystemRolesFixture(orgId)
  if (roleMap["Admin"]) {
    await prisma.organizationMember.updateMany({
      where: { organizationId: orgId, userId: ownerId },
      data: { customRoleId: roleMap["Admin"] },
    })
  }

  // Re-fetch to include updated customRoleId
  return prisma.organization.findUniqueOrThrow({
    where: { id: orgId },
    include: organizationWithOwnerAndMembers,
  })
}

/**
 * Create organization with multiple members
 */
export async function createOrganizationWithMembersFixture(
  memberCount: number = 3,
  input: CreateOrganizationFixtureInput = {}
): Promise<OrganizationWithOwnerAndMembers | null> {
  const prisma = getTestPrismaClient()
  const org = await createOrganizationFixture(input)

  // Create additional members
  for (let i = 0; i < memberCount; i++) {
    const user = await createUserFixture()
    await prisma.organizationMember.create({
      data: {
        id: generateId(),
        organizationId: org.id,
        userId: user.id,
        status: MemberStatus.ACTIVE,
      },
    })
  }

  return prisma.organization.findUnique({
    where: { id: org.id },
    include: organizationWithOwnerAndMembers,
  })
}

/**
 * Add a member to an existing organization.
 * Optionally assign a system role by name (e.g., "Admin", "Recruiter", "Viewer").
 */
export async function addOrganizationMemberFixture(
  organizationId: string,
  userId: string,
  roleName?: string
) {
  const prisma = getTestPrismaClient()

  let customRoleId: string | undefined
  if (roleName) {
    const role = await prisma.customRole.findFirst({
      where: { organizationId, name: roleName, deletedAt: null },
      select: { id: true },
    })
    customRoleId = role?.id
  }

  return prisma.organizationMember.create({
    data: {
      id: generateId(),
      organizationId,
      userId,
      status: MemberStatus.ACTIVE,
      customRoleId,
    },
    include: {
      user: true,
    },
  })
}
