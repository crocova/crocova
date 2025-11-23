import crypto from "crypto"
import type { User, UserRole } from "@prisma/client"

/**
 * Generate a cryptographically secure invitation token
 * @returns 64-character hex string (32 random bytes)
 */
export function generateInvitationToken(): string {
  return crypto.randomBytes(32).toString("hex")
}

/**
 * Get invitation expiry date (7 days from now)
 * @returns Date object 7 days in the future
 */
export function getInvitationExpiry(): Date {
  const expiry = new Date()
  expiry.setDate(expiry.getDate() + 7)
  return expiry
}

/**
 * Check if user is an admin
 * @param user User object
 * @returns true if user has ADMIN role
 */
export function isAdmin(user: Pick<User, "role">): boolean {
  return user.role === "ADMIN"
}

/**
 * Check if user can access invitations feature
 * @param user User object
 * @returns true if user is admin
 */
export function canAccessInvitations(user: Pick<User, "role">): boolean {
  return isAdmin(user)
}

/**
 * Check if user can manage users
 * @param user User object
 * @returns true if user is admin
 */
export function canManageUsers(user: Pick<User, "role">): boolean {
  return isAdmin(user)
}

/**
 * Get user's display name
 * @param user User object
 * @returns Display name or email
 */
export function getUserDisplayName(user: Pick<User, "name" | "email">): string {
  return user.name || user.email.split("@")[0]
}

/**
 * Check if email is in admin whitelist
 * @param email Email address
 * @returns true if email is in ADMIN_WHITELIST env var
 */
export function isAdminWhitelisted(email: string): boolean {
  const whitelist = process.env.ADMIN_WHITELIST?.split(",").map((e) => e.trim().toLowerCase()) || []
  return whitelist.includes(email.toLowerCase())
}

/**
 * Format role for display
 * @param role UserRole enum
 * @returns Formatted role string
 */
export function formatRole(role: UserRole): string {
  const roleMap: Record<UserRole, string> = {
    ADMIN: "Admin",
    USER: "User",
    PENDING: "Pending",
  }
  return roleMap[role]
}
