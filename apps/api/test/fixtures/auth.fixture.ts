import { randomBytes } from "crypto"

import { InvitationStatus, UserRole } from "@prisma/client"

import { generateId } from "../../src/common/utils"
import { getTestPrismaClient } from "../utils/test-prisma"

/**
 * Create a valid session for a user
 * Returns the session token
 */
export async function createSessionFixture(
  userId: string,
  options: { expiresIn?: number } = {}
): Promise<string> {
  const prisma = getTestPrismaClient()
  const sessionToken = randomBytes(32).toString("hex")

  // Default: 30 days from now
  const expiresIn = options.expiresIn ?? 30 * 24 * 60 * 60 * 1000
  const expires = new Date(Date.now() + expiresIn)

  await prisma.session.create({
    data: {
      sessionToken,
      userId,
      expires,
    },
  })

  return sessionToken
}

/**
 * Create an expired session for testing
 */
export async function createExpiredSessionFixture(userId: string): Promise<string> {
  const prisma = getTestPrismaClient()
  const sessionToken = randomBytes(32).toString("hex")

  // Expired 1 hour ago
  const expires = new Date(Date.now() - 60 * 60 * 1000)

  await prisma.session.create({
    data: {
      sessionToken,
      userId,
      expires,
    },
  })

  return sessionToken
}

/**
 * Create a valid invitation for testing
 */
export async function createInvitationFixture(options: {
  email: string
  role?: UserRole
  expiresIn?: number
}): Promise<{ token: string; email: string }> {
  const prisma = getTestPrismaClient()
  const token = randomBytes(32).toString("hex")

  // Default: 7 days from now
  const expiresIn = options.expiresIn ?? 7 * 24 * 60 * 60 * 1000
  const expiresAt = new Date(Date.now() + expiresIn)

  await prisma.invitation.create({
    data: {
      id: generateId(),
      token,
      email: options.email,
      role: options.role ?? UserRole.USER,
      expiresAt,
      status: InvitationStatus.PENDING,
    },
  })

  return { token, email: options.email }
}

/**
 * Create an expired invitation for testing
 */
export async function createExpiredInvitationFixture(
  email: string
): Promise<{ token: string; email: string }> {
  const prisma = getTestPrismaClient()
  const token = randomBytes(32).toString("hex")

  // Expired 1 day ago
  const expiresAt = new Date(Date.now() - 24 * 60 * 60 * 1000)

  await prisma.invitation.create({
    data: {
      id: generateId(),
      token,
      email,
      role: UserRole.USER,
      expiresAt,
      status: InvitationStatus.PENDING,
    },
  })

  return { token, email }
}

/**
 * Create an already-used invitation for testing
 */
export async function createUsedInvitationFixture(
  email: string
): Promise<{ token: string; email: string }> {
  const prisma = getTestPrismaClient()
  const token = randomBytes(32).toString("hex")

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  await prisma.invitation.create({
    data: {
      id: generateId(),
      token,
      email,
      role: UserRole.USER,
      expiresAt,
      status: InvitationStatus.ACCEPTED,
    },
  })

  return { token, email }
}

/**
 * Get auth events for a user
 */
export async function getAuthEventsForUser(userId: string) {
  const prisma = getTestPrismaClient()
  return prisma.authEvent.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  })
}

/**
 * Get session by token
 */
export async function getSessionByToken(sessionToken: string) {
  const prisma = getTestPrismaClient()
  return prisma.session.findUnique({
    where: { sessionToken },
  })
}
