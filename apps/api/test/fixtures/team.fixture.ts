import { TeamRole } from "@prisma/client"

import { generateId } from "../../src/common/utils"
import { getTestPrismaClient } from "../utils/test-prisma"
import { createOrganizationFixture } from "./organization.fixture"

export interface CreateTeamFixtureInput {
  name?: string
  description?: string
  organizationId?: string
  createdById?: string
}

/**
 * Create a team in the test database
 * Also creates the creator as a LEAD member
 */
export async function createTeamFixture(input: CreateTeamFixtureInput = {}) {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

  // Create org if not provided
  let organizationId = input.organizationId
  let createdById = input.createdById

  if (!organizationId) {
    const org = await createOrganizationFixture()
    organizationId = org.id
    createdById = createdById ?? org.ownerId
  }

  if (!createdById) {
    // If org was provided but creator wasn't, use org owner
    const org = await prisma.organization.findUnique({
      where: { id: organizationId },
    })
    createdById = org!.ownerId
  }

  const teamId = generateId()

  return prisma.team.create({
    data: {
      id: teamId,
      organizationId,
      name: input.name ?? `Test Team ${uniqueSuffix}`,
      description: input.description ?? "Test team for E2E tests",
      createdBy: createdById,
      settings: {},
      // Creator becomes team lead
      members: {
        create: {
          id: generateId(),
          userId: createdById,
          role: TeamRole.LEAD,
        },
      },
    },
    include: {
      organization: true,
      creator: true,
      members: {
        include: {
          user: true,
        },
      },
    },
  })
}

/**
 * Add a member to an existing team
 */
export async function addTeamMemberFixture(
  teamId: string,
  userId: string,
  role: TeamRole = TeamRole.MEMBER
) {
  const prisma = getTestPrismaClient()

  return prisma.teamMember.create({
    data: {
      id: generateId(),
      teamId,
      userId,
      role,
    },
    include: {
      user: true,
    },
  })
}
