import { PermissionAction, PermissionResource, Prisma } from "@prisma/client"

import { generateId } from "../../src/common/utils"
import { getTestPrismaClient } from "../utils/test-prisma"

// Define the include clause for type inference
const roleWithPermissions = {
  permissions: true,
} satisfies Prisma.CustomRoleInclude

export type RoleWithPermissions = Prisma.CustomRoleGetPayload<{
  include: typeof roleWithPermissions
}>

export interface CreateRoleFixtureInput {
  organizationId: string
  name?: string
  description?: string
  isSystem?: boolean
  isDefault?: boolean
  color?: string
}

export interface CreateRoleWithPermissionsFixtureInput extends CreateRoleFixtureInput {
  permissions: Array<{
    action: PermissionAction
    resource: PermissionResource
    conditions?: Prisma.JsonValue
    fields?: string[]
    inverted?: boolean
  }>
}

/**
 * Create a custom role in the test database
 */
export async function createRoleFixture(
  input: CreateRoleFixtureInput
): Promise<Prisma.CustomRoleGetPayload<{ include: typeof roleWithPermissions }>> {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

  return prisma.customRole.create({
    data: {
      id: generateId(),
      organizationId: input.organizationId,
      name: input.name ?? `Test Role ${uniqueSuffix}`,
      description: input.description ?? "Test role for E2E tests",
      isSystem: input.isSystem ?? false,
      isDefault: input.isDefault ?? false,
      color: input.color ?? null,
    },
    include: roleWithPermissions,
  })
}

/**
 * Create a custom role with specific permissions
 */
export async function createRoleWithPermissionsFixture(
  input: CreateRoleWithPermissionsFixtureInput
): Promise<RoleWithPermissions> {
  const prisma = getTestPrismaClient()
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`

  return prisma.customRole.create({
    data: {
      id: generateId(),
      organizationId: input.organizationId,
      name: input.name ?? `Test Role ${uniqueSuffix}`,
      description: input.description ?? "Test role for E2E tests",
      isSystem: input.isSystem ?? false,
      isDefault: input.isDefault ?? false,
      color: input.color ?? null,
      permissions: {
        create: input.permissions.map((p) => ({
          id: generateId(),
          action: p.action,
          resource: p.resource,
          conditions: p.conditions ?? Prisma.DbNull,
          fields: p.fields ?? [],
          inverted: p.inverted ?? false,
        })),
      },
    },
    include: roleWithPermissions,
  })
}

/**
 * Create a system role (non-editable)
 */
export async function createSystemRoleFixture(
  input: Omit<CreateRoleFixtureInput, "isSystem">
): Promise<RoleWithPermissions> {
  return createRoleFixture({
    ...input,
    isSystem: true,
  })
}

/**
 * Create a default role (auto-assigned to new members)
 */
export async function createDefaultRoleFixture(
  input: Omit<CreateRoleFixtureInput, "isDefault">
): Promise<RoleWithPermissions> {
  return createRoleFixture({
    ...input,
    isDefault: true,
  })
}

/**
 * Assign a custom role to an organization member
 */
export async function assignRoleToMemberFixture(
  roleId: string,
  memberId: string
): Promise<Prisma.OrganizationMemberGetPayload<{ include: { customRole: true } }>> {
  const prisma = getTestPrismaClient()

  return prisma.organizationMember.update({
    where: { id: memberId },
    data: { customRoleId: roleId },
    include: { customRole: true },
  })
}

/**
 * Create a user permission override
 */
export async function createUserPermissionFixture(input: {
  organizationId: string
  userId: string
  action: PermissionAction
  resource: PermissionResource
  conditions?: Prisma.JsonValue
  fields?: string[]
  inverted?: boolean
  reason?: string
  expiresAt?: Date
  grantedById?: string
}) {
  const prisma = getTestPrismaClient()

  return prisma.userPermission.create({
    data: {
      id: generateId(),
      organizationId: input.organizationId,
      userId: input.userId,
      action: input.action,
      resource: input.resource,
      conditions: input.conditions ?? Prisma.DbNull,
      fields: input.fields ?? [],
      inverted: input.inverted ?? false,
      reason: input.reason ?? null,
      expiresAt: input.expiresAt ?? null,
      grantedById: input.grantedById ?? null,
    },
  })
}
