import { execSync } from "child_process"
import * as path from "path"

import { getTestPrismaClient } from "./test-prisma"

const API_ROOT = path.resolve(__dirname, "../..")

/**
 * Reset database schema - uses db push for a clean schema
 * This avoids migration ordering issues in tests
 */
export async function resetDatabase(): Promise<void> {
  // Use db push to create a fresh schema without running migrations
  // This is faster and avoids migration ordering issues
  execSync("npx prisma db push --force-reset --accept-data-loss", {
    cwd: API_ROOT,
    env: {
      ...process.env,
      DATABASE_URL: process.env.DATABASE_URL,
    },
    stdio: "pipe",
  })
}

/**
 * Clean all data from database while preserving schema
 * Use between tests for faster cleanup than full reset
 */
export async function cleanDatabase(): Promise<void> {
  const prisma = getTestPrismaClient()

  // Delete in order respecting foreign key constraints
  // Order matters: delete children before parents
  await prisma.$transaction([
    // Email templates (must be before organization)
    prisma.emailTemplateEvent.deleteMany(),
    prisma.emailTemplateUsage.deleteMany(),
    prisma.emailTemplate.deleteMany(),
    // Applications (must be before jobPosting and organization)
    prisma.applicationEvent.deleteMany(),
    prisma.application.deleteMany(),
    prisma.applicant.deleteMany(),
    // Job postings
    prisma.jobPostingEvent.deleteMany(),
    prisma.jobPostingLocation.deleteMany(),
    prisma.jobPosting.deleteMany(),
    prisma.department.deleteMany(),
    prisma.teamMember.deleteMany(),
    prisma.team.deleteMany(),
    prisma.organizationInvitation.deleteMany(),
    // Roles and permissions (must be before organizationMember)
    prisma.userPermission.deleteMany(),
    prisma.permissionEvent.deleteMany(),
    prisma.rolePermission.deleteMany(),
    prisma.customRole.deleteMany(),
    prisma.organizationMember.deleteMany(),
    prisma.organizationEvent.deleteMany(),
    prisma.organization.deleteMany(),
    prisma.invitation.deleteMany(),
    prisma.authEvent.deleteMany(),
    prisma.session.deleteMany(),
    prisma.verificationToken.deleteMany(),
    prisma.account.deleteMany(),
    prisma.user.deleteMany(),
    // Note: countries/states/cities are reference data, typically not cleaned
  ])
}

/**
 * Full teardown - clean data and disconnect
 */
export async function teardownDatabase(): Promise<void> {
  await cleanDatabase()
}
