-- CreateEnum
CREATE TYPE "ReminderType" AS ENUM ('REMINDER_24H', 'REMINDER_1H', 'REMINDER_15M');

-- CreateEnum
CREATE TYPE "ReminderRecipientType" AS ENUM ('CANDIDATE', 'INTERVIEWER');

-- CreateEnum
CREATE TYPE "ReminderStatus" AS ENUM ('PENDING', 'SENT', 'FAILED', 'CANCELLED');

-- CreateTable
CREATE TABLE "interviewer_availabilities" (
    "id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "day_of_week" INTEGER NOT NULL,
    "start_time" TEXT NOT NULL,
    "end_time" TEXT NOT NULL,
    "timezone" TEXT NOT NULL,
    "is_recurring" BOOLEAN NOT NULL DEFAULT true,
    "effective_from" TIMESTAMP(3),
    "effective_to" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "interviewer_availabilities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interviewer_blocked_times" (
    "id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "start_time" TIMESTAMP(3) NOT NULL,
    "end_time" TIMESTAMP(3) NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "interviewer_blocked_times_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interview_reminders" (
    "id" TEXT NOT NULL,
    "interview_id" TEXT NOT NULL,
    "reminder_type" "ReminderType" NOT NULL,
    "scheduled_for" TIMESTAMP(3) NOT NULL,
    "recipient_email" TEXT NOT NULL,
    "recipient_type" "ReminderRecipientType" NOT NULL,
    "status" "ReminderStatus" NOT NULL DEFAULT 'PENDING',
    "sent_at" TIMESTAMP(3),
    "error" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "interview_reminders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "interviewer_availabilities_member_id_idx" ON "interviewer_availabilities"("member_id");

-- CreateIndex
CREATE INDEX "interviewer_availabilities_deleted_at_idx" ON "interviewer_availabilities"("deleted_at");

-- CreateIndex
CREATE INDEX "interviewer_blocked_times_member_id_idx" ON "interviewer_blocked_times"("member_id");

-- CreateIndex
CREATE INDEX "interviewer_blocked_times_start_time_end_time_idx" ON "interviewer_blocked_times"("start_time", "end_time");

-- CreateIndex
CREATE INDEX "interviewer_blocked_times_deleted_at_idx" ON "interviewer_blocked_times"("deleted_at");

-- CreateIndex
CREATE INDEX "interview_reminders_scheduled_for_status_idx" ON "interview_reminders"("scheduled_for", "status");

-- CreateIndex
CREATE INDEX "interview_reminders_deleted_at_idx" ON "interview_reminders"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "interview_reminders_interview_id_reminder_type_recipient_em_key" ON "interview_reminders"("interview_id", "reminder_type", "recipient_email");

-- AddForeignKey
ALTER TABLE "interviewer_availabilities" ADD CONSTRAINT "interviewer_availabilities_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "interviewer_pool_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interviewer_blocked_times" ADD CONSTRAINT "interviewer_blocked_times_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "interviewer_pool_members"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interview_reminders" ADD CONSTRAINT "interview_reminders_interview_id_fkey" FOREIGN KEY ("interview_id") REFERENCES "scheduled_interviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;
