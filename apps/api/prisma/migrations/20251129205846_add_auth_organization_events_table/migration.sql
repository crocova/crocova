/*
  Warnings:

  - You are about to drop the `audit_logs` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "AuthEventAction" AS ENUM ('USER_SIGN_IN', 'USER_SIGN_OUT', 'TOKEN_REFRESHED');

-- CreateEnum
CREATE TYPE "OrganizationEventAction" AS ENUM ('ORGANIZATION_CREATED', 'ORGANIZATION_UPDATED', 'ORGANIZATION_DELETED', 'ORGANIZATION_MEMBER_ADDED', 'ORGANIZATION_MEMBER_REMOVED', 'ORGANIZATION_MEMBER_ROLE_CHANGED', 'ORGANIZATION_INVITATION_SENT', 'ORGANIZATION_INVITATION_ACCEPTED', 'ORGANIZATION_INVITATION_REVOKED', 'TEAM_CREATED', 'TEAM_UPDATED', 'TEAM_DELETED', 'TEAM_MEMBER_ADDED', 'TEAM_MEMBER_REMOVED', 'TEAM_MEMBER_ROLE_CHANGED');

-- DropTable
DROP TABLE "audit_logs";

-- DropEnum
DROP TYPE "AuditAction";

-- CreateTable
CREATE TABLE "auth_events" (
    "id" TEXT NOT NULL,
    "action" "AuthEventAction" NOT NULL,
    "user_id" TEXT,
    "email" TEXT,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organization_events" (
    "id" TEXT NOT NULL,
    "action" "OrganizationEventAction" NOT NULL,
    "organization_id" TEXT NOT NULL,
    "user_id" TEXT,
    "target_user_id" TEXT,
    "target_team_id" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "organization_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "auth_events_user_id_idx" ON "auth_events"("user_id");

-- CreateIndex
CREATE INDEX "auth_events_action_idx" ON "auth_events"("action");

-- CreateIndex
CREATE INDEX "auth_events_created_at_idx" ON "auth_events"("created_at");

-- CreateIndex
CREATE INDEX "auth_events_email_idx" ON "auth_events"("email");

-- CreateIndex
CREATE INDEX "organization_events_organization_id_idx" ON "organization_events"("organization_id");

-- CreateIndex
CREATE INDEX "organization_events_user_id_idx" ON "organization_events"("user_id");

-- CreateIndex
CREATE INDEX "organization_events_action_idx" ON "organization_events"("action");

-- CreateIndex
CREATE INDEX "organization_events_created_at_idx" ON "organization_events"("created_at");

-- CreateIndex
CREATE INDEX "organization_events_target_user_id_idx" ON "organization_events"("target_user_id");

-- CreateIndex
CREATE INDEX "organization_events_target_team_id_idx" ON "organization_events"("target_team_id");
