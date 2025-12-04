import { randomBytes } from "crypto"

import { getTestPrismaClient } from "../utils/test-prisma"
import { createOrganizationFixture } from "./organization.fixture"

export interface CreateDepartmentFixtureInput {
  name?: string
  description?: string
  organizationId?: string
}

/**
 * Generate a department ID (24-char hex string like the real implementation)
 */
function generateDepartmentId(): string {
  return randomBytes(12).toString("hex")
}

/**
 * Create a department in the test database
 */
export async function createDepartmentFixture(input: CreateDepartmentFixtureInput = {}) {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

  // Create org if not provided
  let organizationId = input.organizationId

  if (!organizationId) {
    const org = await createOrganizationFixture()
    organizationId = org.id
  }

  return prisma.department.create({
    data: {
      id: generateDepartmentId(),
      organizationId,
      name: input.name ?? `Test Department ${uniqueSuffix}`,
      description: input.description ?? "Test department for E2E tests",
    },
    include: {
      organization: true,
    },
  })
}

/**
 * Create multiple departments for an organization
 */
export async function createDepartmentsFixture(organizationId: string, names: string[]) {
  const prisma = getTestPrismaClient()

  const departments = await Promise.all(
    names.map((name) =>
      prisma.department.create({
        data: {
          id: generateDepartmentId(),
          organizationId,
          name,
        },
      })
    )
  )

  return departments
}
