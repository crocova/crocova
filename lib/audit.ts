import { prisma } from "./prisma"
import type { AuditAction } from "@prisma/client"

interface AuditLogParams {
  action: AuditAction
  userId?: string
  email?: string
  metadata?: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
}

/**
 * Create an audit log entry
 * @param params Audit log parameters
 * @returns Created audit log
 */
export async function logAudit({
  action,
  userId,
  email,
  metadata,
  ipAddress,
  userAgent,
}: AuditLogParams) {
  try {
    return await prisma.auditLog.create({
      data: {
        action,
        userId,
        email,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : null,
        ipAddress,
        userAgent,
      },
    })
  } catch (error) {
    // Don't fail the main operation if audit logging fails
    console.error("Failed to create audit log:", error)
    return null
  }
}

/**
 * Log user login
 * @param userId User ID
 * @param email User email
 * @param ipAddress IP address
 * @param userAgent User agent
 */
export async function logUserLogin(
  userId: string,
  email: string,
  ipAddress?: string,
  userAgent?: string
) {
  return logAudit({
    action: "USER_LOGIN",
    userId,
    email,
    ipAddress,
    userAgent,
  })
}

/**
 * Log user logout
 * @param userId User ID
 * @param email User email
 */
export async function logUserLogout(userId: string, email: string) {
  return logAudit({
    action: "USER_LOGOUT",
    userId,
    email,
  })
}

/**
 * Log user creation
 * @param userId User ID
 * @param email User email
 * @param role User role
 */
export async function logUserCreated(userId: string, email: string, role: string) {
  return logAudit({
    action: "USER_CREATED",
    userId,
    email,
    metadata: { role },
  })
}

/**
 * Log user update
 * @param userId User ID
 * @param email User email
 * @param changes Changed fields
 */
export async function logUserUpdated(
  userId: string,
  email: string,
  changes: Record<string, unknown>
) {
  return logAudit({
    action: "USER_UPDATED",
    userId,
    email,
    metadata: changes,
  })
}

/**
 * Log user deletion
 * @param userId User ID
 * @param email User email
 */
export async function logUserDeleted(userId: string, email: string) {
  return logAudit({
    action: "USER_DELETED",
    userId,
    email,
  })
}

/**
 * Log invitation sent
 * @param email Invited email
 * @param role Invited role
 * @param invitedBy Inviter user ID
 */
export async function logInvitationSent(email: string, role: string, invitedBy: string) {
  return logAudit({
    action: "INVITATION_SENT",
    userId: invitedBy,
    email,
    metadata: { role },
  })
}

/**
 * Log invitation accepted
 * @param email Accepted email
 * @param userId Created user ID
 */
export async function logInvitationAccepted(email: string, userId: string) {
  return logAudit({
    action: "INVITATION_ACCEPTED",
    userId,
    email,
  })
}

/**
 * Log invitation revoked
 * @param email Revoked email
 * @param revokedBy Revoker user ID
 */
export async function logInvitationRevoked(email: string, revokedBy: string) {
  return logAudit({
    action: "INVITATION_REVOKED",
    userId: revokedBy,
    email,
  })
}

/**
 * Log invitation expired
 * @param email Expired email
 */
export async function logInvitationExpired(email: string) {
  return logAudit({
    action: "INVITATION_EXPIRED",
    email,
  })
}
