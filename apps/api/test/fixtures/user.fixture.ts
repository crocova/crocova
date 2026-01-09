import { UserRole, UserStatus } from "@prisma/client"

import { generateId } from "../../src/common/utils"
import { getTestPrismaClient } from "../utils/test-prisma"

export interface CreateUserFixtureInput {
  id?: string
  email?: string
  name?: string
  role?: UserRole
  status?: UserStatus
  currentOrganizationId?: string | null
}

/**
 * Ensure test timezone exists and return its ID
 */
async function ensureTestTimezone(): Promise<string> {
  const prisma = getTestPrismaClient()
  const timezone = await prisma.timezone.upsert({
    where: { code: "UTC" },
    update: {},
    create: {
      id: "test-utc-timezone",
      code: "UTC",
      label: "UTC",
      utcOffset: "+00:00",
      region: "UTC",
    },
  })
  return timezone.id
}

/**
 * Create a user in the test database
 */
export async function createUserFixture(input: CreateUserFixtureInput = {}) {
  const prisma = getTestPrismaClient()

  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

  // Ensure timezone exists first
  const timezoneId = await ensureTestTimezone()

  return prisma.user.create({
    data: {
      id: input.id ?? generateId(),
      email: input.email ?? `user-${uniqueSuffix}@test.com`,
      name: input.name ?? `Test User ${uniqueSuffix}`,
      role: input.role ?? UserRole.USER,
      status: input.status ?? UserStatus.ACTIVE,
      currentOrganizationId: input.currentOrganizationId ?? null,
      emailVerified: new Date(),
      timezoneId,
    },
    include: {
      timezone: true,
    },
  })
}

/**
 * Create an admin user
 */
export async function createAdminUserFixture(input: Partial<CreateUserFixtureInput> = {}) {
  return createUserFixture({
    ...input,
    role: UserRole.ADMIN,
  })
}

/**
 * Create a superadmin user
 */
export async function createSuperadminUserFixture(input: Partial<CreateUserFixtureInput> = {}) {
  return createUserFixture({
    ...input,
    role: UserRole.SUPERADMIN,
  })
}
