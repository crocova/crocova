import { randomBytes } from "crypto"

import { InvitationStatus, OrganizationRole, UserRole } from "@prisma/client"

import { generateId } from "../../src/common/utils"
import { getTestPrismaClient } from "../utils/test-prisma"

// ============================================
// USER INVITATION FIXTURES
// ============================================

/**
 * Create a user invitation with full control over all fields
 */
export async function createUserInvitationFixture(options: {
  email?: string
  role?: UserRole
  status?: InvitationStatus
  invitedBy?: string
  expiresIn?: number // milliseconds from now (negative for expired)
  token?: string
}): Promise<{
  id: string
  token: string
  email: string
  role: UserRole
  status: InvitationStatus
  invitedBy: string | null
  expiresAt: Date
}> {
  const prisma = getTestPrismaClient()
  const id = generateId()
  const token = options.token ?? randomBytes(32).toString("hex")
  const email =
    options.email ?? `invite-${Date.now()}-${Math.random().toString(36).slice(2)}@test.com`

  // Default: 7 days from now
  const expiresIn = options.expiresIn ?? 7 * 24 * 60 * 60 * 1000
  const expiresAt = new Date(Date.now() + expiresIn)

  const invitation = await prisma.invitation.create({
    data: {
      id,
      token,
      email,
      role: options.role ?? UserRole.USER,
      status: options.status ?? InvitationStatus.PENDING,
      invitedBy: options.invitedBy ?? null,
      expiresAt,
    },
  })

  return {
    id: invitation.id,
    token: invitation.token,
    email: invitation.email,
    role: invitation.role,
    status: invitation.status,
    invitedBy: invitation.invitedBy,
    expiresAt: invitation.expiresAt,
  }
}

/**
 * Create a PENDING user invitation (valid, not expired)
 */
export async function createPendingUserInvitationFixture(
  email?: string,
  invitedBy?: string,
  role?: UserRole
): Promise<{ id: string; token: string; email: string }> {
  return createUserInvitationFixture({
    email,
    invitedBy,
    role,
    status: InvitationStatus.PENDING,
  })
}

/**
 * Create an ACCEPTED user invitation
 */
export async function createAcceptedUserInvitationFixture(
  email?: string
): Promise<{ id: string; token: string; email: string }> {
  return createUserInvitationFixture({
    email,
    status: InvitationStatus.ACCEPTED,
  })
}

/**
 * Create a REVOKED user invitation
 */
export async function createRevokedUserInvitationFixture(
  email?: string
): Promise<{ id: string; token: string; email: string }> {
  return createUserInvitationFixture({
    email,
    status: InvitationStatus.REVOKED,
  })
}

/**
 * Create an EXPIRED user invitation (past expiry date, still PENDING status)
 */
export async function createExpiredUserInvitationFixture(
  email?: string
): Promise<{ id: string; token: string; email: string }> {
  return createUserInvitationFixture({
    email,
    status: InvitationStatus.PENDING,
    expiresIn: -24 * 60 * 60 * 1000, // Expired 1 day ago
  })
}

// ============================================
// ORGANIZATION INVITATION FIXTURES
// ============================================

/**
 * Create an organization invitation with full control over all fields
 */
export async function createOrganizationInvitationFixture(options: {
  organizationId: string
  invitedBy: string
  email?: string
  role?: OrganizationRole
  status?: InvitationStatus
  expiresIn?: number // milliseconds from now (negative for expired)
  message?: string
  token?: string
}): Promise<{
  id: string
  token: string
  email: string
  organizationId: string
  role: OrganizationRole
  status: InvitationStatus
  invitedBy: string
  expiresAt: Date
  message: string | null
}> {
  const prisma = getTestPrismaClient()
  const id = generateId()
  const token = options.token ?? randomBytes(32).toString("hex")
  const email =
    options.email ?? `org-invite-${Date.now()}-${Math.random().toString(36).slice(2)}@test.com`

  // Default: 7 days from now
  const expiresIn = options.expiresIn ?? 7 * 24 * 60 * 60 * 1000
  const expiresAt = new Date(Date.now() + expiresIn)

  // Ensure test timezone exists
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

  const invitation = await prisma.organizationInvitation.create({
    data: {
      id,
      token,
      email,
      organizationId: options.organizationId,
      role: options.role ?? OrganizationRole.MEMBER,
      status: options.status ?? InvitationStatus.PENDING,
      invitedBy: options.invitedBy,
      timezoneId: timezone.id,
      expiresAt,
      message: options.message ?? null,
    },
  })

  return {
    id: invitation.id,
    token: invitation.token,
    email: invitation.email,
    organizationId: invitation.organizationId,
    role: invitation.role,
    status: invitation.status,
    invitedBy: invitation.invitedBy,
    expiresAt: invitation.expiresAt,
    message: invitation.message,
  }
}

/**
 * Create a PENDING organization invitation
 */
export async function createPendingOrgInvitationFixture(
  organizationId: string,
  invitedBy: string,
  email?: string,
  role?: OrganizationRole
): Promise<{ id: string; token: string; email: string; organizationId: string }> {
  return createOrganizationInvitationFixture({
    organizationId,
    invitedBy,
    email,
    role,
    status: InvitationStatus.PENDING,
  })
}

/**
 * Create an EXPIRED organization invitation (past expiry date)
 */
export async function createExpiredOrgInvitationFixture(
  organizationId: string,
  invitedBy: string,
  email?: string
): Promise<{ id: string; token: string; email: string; organizationId: string }> {
  return createOrganizationInvitationFixture({
    organizationId,
    invitedBy,
    email,
    status: InvitationStatus.PENDING,
    expiresIn: -24 * 60 * 60 * 1000, // Expired 1 day ago
  })
}

/**
 * Create an ACCEPTED organization invitation
 */
export async function createAcceptedOrgInvitationFixture(
  organizationId: string,
  invitedBy: string,
  email?: string
): Promise<{ id: string; token: string; email: string; organizationId: string }> {
  return createOrganizationInvitationFixture({
    organizationId,
    invitedBy,
    email,
    status: InvitationStatus.ACCEPTED,
  })
}

/**
 * Create a REVOKED organization invitation
 */
export async function createRevokedOrgInvitationFixture(
  organizationId: string,
  invitedBy: string,
  email?: string
): Promise<{ id: string; token: string; email: string; organizationId: string }> {
  return createOrganizationInvitationFixture({
    organizationId,
    invitedBy,
    email,
    status: InvitationStatus.REVOKED,
  })
}
