import { randomUUID } from "crypto"

import {
  MemberStatus,
  OrganizationPlan,
  OrganizationRole,
  OrganizationStatus,
} from "@prisma/client"

import { getTestPrismaClient } from "../utils/test-prisma"
import { createUserFixture } from "./user.fixture"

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
export async function createOrganizationFixture(input: CreateOrganizationFixtureInput = {}) {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

  // Create owner if not provided
  let ownerId = input.ownerId
  if (!ownerId) {
    const owner = await createUserFixture()
    ownerId = owner.id
  }

  const orgId = randomUUID()
  const slug = input.slug ?? `test-org-${uniqueSuffix}`

  return prisma.organization.create({
    data: {
      id: orgId,
      name: input.name ?? `Test Organization ${uniqueSuffix}`,
      slug,
      description: input.description ?? "Test organization for E2E tests",
      ownerId,
      plan: input.plan ?? OrganizationPlan.FREE,
      status: input.status ?? OrganizationStatus.ACTIVE,
      settings: {},
      // Automatically add owner as OWNER member
      members: {
        create: {
          id: randomUUID(),
          userId: ownerId,
          role: OrganizationRole.OWNER,
          status: MemberStatus.ACTIVE,
        },
      },
    },
    include: {
      owner: true,
      members: {
        include: {
          user: true,
        },
      },
    },
  })
}

/**
 * Create organization with multiple members
 */
export async function createOrganizationWithMembersFixture(
  memberCount: number = 3,
  input: CreateOrganizationFixtureInput = {}
) {
  const prisma = getTestPrismaClient()
  const org = await createOrganizationFixture(input)

  // Create additional members
  for (let i = 0; i < memberCount; i++) {
    const user = await createUserFixture()
    await prisma.organizationMember.create({
      data: {
        id: randomUUID(),
        organizationId: org.id,
        userId: user.id,
        role: OrganizationRole.MEMBER,
        status: MemberStatus.ACTIVE,
      },
    })
  }

  return prisma.organization.findUnique({
    where: { id: org.id },
    include: {
      owner: true,
      members: {
        include: {
          user: true,
        },
      },
    },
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
      id: randomUUID(),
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
