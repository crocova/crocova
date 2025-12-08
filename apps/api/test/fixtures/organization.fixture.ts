import {
  MemberStatus,
  OrganizationPlan,
  OrganizationRole,
  OrganizationStatus,
  Prisma,
} from "@prisma/client"

import { generateId } from "../../src/common/utils"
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
 * Create an organization in the test database
 * Also creates the owner as an OWNER member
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

  return prisma.organization.create({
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
      // Automatically add owner as OWNER member
      members: {
        create: {
          id: generateId(),
          userId: ownerId,
          role: OrganizationRole.OWNER,
          status: MemberStatus.ACTIVE,
        },
      },
    },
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
        role: OrganizationRole.MEMBER,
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
 * Add a member to an existing organization
 */
export async function addOrganizationMemberFixture(
  organizationId: string,
  userId: string,
  role: OrganizationRole = OrganizationRole.MEMBER
) {
  const prisma = getTestPrismaClient()

  return prisma.organizationMember.create({
    data: {
      id: generateId(),
      organizationId,
      userId,
      role,
      status: MemberStatus.ACTIVE,
    },
    include: {
      user: true,
    },
  })
}
