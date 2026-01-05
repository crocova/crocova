-- CreateEnum
CREATE TYPE "PoolSelectionMode" AS ENUM ('ROUND_ROBIN', 'LOAD_BALANCED', 'RANDOM', 'MANUAL');

-- CreateEnum
CREATE TYPE "InterviewStatus" AS ENUM ('PENDING_SCHEDULING', 'SCHEDULED', 'RESCHEDULED', 'CANCELLED', 'COMPLETED', 'NO_SHOW');

-- CreateEnum
CREATE TYPE "InterviewFormat" AS ENUM ('VIDEO_CALL', 'PHONE', 'IN_PERSON');

-- CreateEnum
CREATE TYPE "ParticipantStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'TENTATIVE');

-- CreateTable
CREATE TABLE "interviewer_pools" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "selection_mode" "PoolSelectionMode" NOT NULL DEFAULT 'LOAD_BALANCED',
    "created_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "interviewer_pools_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interviewer_pool_members" (
    "id" TEXT NOT NULL,
    "pool_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "max_interviews_per_day" INTEGER NOT NULL DEFAULT 4,
    "max_interviews_per_week" INTEGER NOT NULL DEFAULT 15,
    "is_available" BOOLEAN NOT NULL DEFAULT true,
    "assignment_count" INTEGER NOT NULL DEFAULT 0,
    "last_assigned_at" TIMESTAMP(3),
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "interviewer_pool_members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scheduled_interviews" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "journey_execution_id" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "duration" INTEGER NOT NULL,
    "format" "InterviewFormat" NOT NULL,
    "status" "InterviewStatus" NOT NULL DEFAULT 'PENDING_SCHEDULING',
    "scheduled_at" TIMESTAMP(3),
    "timezone" TEXT,
    "meeting_link" TEXT,
    "booking_token" TEXT NOT NULL,
    "candidate_email" TEXT NOT NULL,
    "candidate_name" TEXT NOT NULL,
    "booking_link_sent_at" TIMESTAMP(3),
    "confirmed_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "reschedule_count" INTEGER NOT NULL DEFAULT 0,
    "max_reschedules" INTEGER NOT NULL DEFAULT 2,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "scheduled_interviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interview_participants" (
    "id" TEXT NOT NULL,
    "interview_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "is_required" BOOLEAN NOT NULL DEFAULT true,
    "status" "ParticipantStatus" NOT NULL DEFAULT 'PENDING',
    "decline_reason" TEXT,
    "calendar_event_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "interview_participants_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "interviewer_pools_organization_id_idx" ON "interviewer_pools"("organization_id");

-- CreateIndex
CREATE INDEX "interviewer_pools_deleted_at_idx" ON "interviewer_pools"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "interviewer_pools_organization_id_name_deleted_at_key" ON "interviewer_pools"("organization_id", "name", "deleted_at");

-- CreateIndex
CREATE INDEX "interviewer_pool_members_pool_id_idx" ON "interviewer_pool_members"("pool_id");

-- CreateIndex
CREATE INDEX "interviewer_pool_members_user_id_idx" ON "interviewer_pool_members"("user_id");

-- CreateIndex
CREATE INDEX "interviewer_pool_members_deleted_at_idx" ON "interviewer_pool_members"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "interviewer_pool_members_pool_id_user_id_key" ON "interviewer_pool_members"("pool_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "scheduled_interviews_booking_token_key" ON "scheduled_interviews"("booking_token");

-- CreateIndex
CREATE INDEX "scheduled_interviews_organization_id_idx" ON "scheduled_interviews"("organization_id");

-- CreateIndex
CREATE INDEX "scheduled_interviews_journey_execution_id_idx" ON "scheduled_interviews"("journey_execution_id");

-- CreateIndex
CREATE INDEX "scheduled_interviews_status_idx" ON "scheduled_interviews"("status");

-- CreateIndex
CREATE INDEX "scheduled_interviews_scheduled_at_idx" ON "scheduled_interviews"("scheduled_at");

-- CreateIndex
CREATE INDEX "scheduled_interviews_deleted_at_idx" ON "scheduled_interviews"("deleted_at");

-- CreateIndex
CREATE INDEX "interview_participants_interview_id_idx" ON "interview_participants"("interview_id");

-- CreateIndex
CREATE INDEX "interview_participants_user_id_idx" ON "interview_participants"("user_id");

-- CreateIndex
CREATE INDEX "interview_participants_deleted_at_idx" ON "interview_participants"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "interview_participants_interview_id_user_id_key" ON "interview_participants"("interview_id", "user_id");

-- AddForeignKey
ALTER TABLE "interviewer_pools" ADD CONSTRAINT "interviewer_pools_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interviewer_pools" ADD CONSTRAINT "interviewer_pools_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interviewer_pool_members" ADD CONSTRAINT "interviewer_pool_members_pool_id_fkey" FOREIGN KEY ("pool_id") REFERENCES "interviewer_pools"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interviewer_pool_members" ADD CONSTRAINT "interviewer_pool_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scheduled_interviews" ADD CONSTRAINT "scheduled_interviews_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interview_participants" ADD CONSTRAINT "interview_participants_interview_id_fkey" FOREIGN KEY ("interview_id") REFERENCES "scheduled_interviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interview_participants" ADD CONSTRAINT "interview_participants_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scheduled_interviews" ADD CONSTRAINT "scheduled_interviews_journey_execution_id_fkey" FOREIGN KEY ("journey_execution_id") REFERENCES "journey_executions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
