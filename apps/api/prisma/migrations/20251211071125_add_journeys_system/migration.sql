-- CreateEnum
CREATE TYPE "JourneyStatus" AS ENUM ('DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "JourneyTriggerType" AS ENUM ('APPLICATION_RECEIVED', 'APPLICATION_STATUS_CHANGED', 'MANUAL');

-- CreateEnum
CREATE TYPE "JourneyStepType" AS ENUM ('ANALYZE_CV', 'AI_SCREEN_CALL', 'AI_SCREEN_VIDEO', 'HIRING_MANAGER_SCREEN', 'END');

-- CreateEnum
CREATE TYPE "JourneyNotificationChannel" AS ENUM ('EMAIL', 'SLACK', 'LINEAR');

-- CreateEnum
CREATE TYPE "NotificationTriggerCondition" AS ENUM ('ON_SUCCESS', 'ON_FAILURE', 'ALWAYS');

-- CreateEnum
CREATE TYPE "JourneyExecutionStatus" AS ENUM ('PENDING', 'RUNNING', 'PAUSED', 'COMPLETED', 'FAILED', 'CANCELLED', 'TIMED_OUT');

-- CreateEnum
CREATE TYPE "JourneyStepExecutionStatus" AS ENUM ('PENDING', 'RUNNING', 'WAITING', 'COMPLETED', 'FAILED', 'SKIPPED', 'CANCELLED', 'TIMED_OUT');

-- CreateEnum
CREATE TYPE "JourneyEventAction" AS ENUM ('JOURNEY_CREATED', 'JOURNEY_UPDATED', 'JOURNEY_ACTIVATED', 'JOURNEY_PAUSED', 'JOURNEY_ARCHIVED', 'JOURNEY_DELETED', 'STEP_ADDED', 'STEP_UPDATED', 'STEP_REMOVED', 'STEP_REORDERED', 'NOTIFICATION_ADDED', 'NOTIFICATION_UPDATED', 'NOTIFICATION_REMOVED', 'EXECUTION_STARTED', 'EXECUTION_COMPLETED', 'EXECUTION_FAILED', 'EXECUTION_CANCELLED', 'STEP_EXECUTION_STARTED', 'STEP_EXECUTION_COMPLETED', 'STEP_EXECUTION_FAILED', 'STEP_EXECUTION_RETRIED', 'NOTIFICATION_SENT', 'NOTIFICATION_FAILED');

-- AlterTable
ALTER TABLE "email_templates" ALTER COLUMN "status" SET DEFAULT 'PUBLISHED';

-- CreateTable
CREATE TABLE "journeys" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" "JourneyStatus" NOT NULL DEFAULT 'DRAFT',
    "triggerType" "JourneyTriggerType" NOT NULL,
    "trigger_config" JSONB NOT NULL DEFAULT '{}',
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_by_id" TEXT NOT NULL,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "journeys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_job_postings" (
    "id" TEXT NOT NULL,
    "journey_id" TEXT NOT NULL,
    "job_posting_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "journey_job_postings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_steps" (
    "id" TEXT NOT NULL,
    "journey_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "JourneyStepType" NOT NULL,
    "is_enabled" BOOLEAN NOT NULL DEFAULT true,
    "config" JSONB NOT NULL DEFAULT '{}',
    "order_index" TEXT NOT NULL,
    "timeout_seconds" INTEGER,
    "max_retries" INTEGER NOT NULL DEFAULT 0,
    "retry_delay_ms" INTEGER NOT NULL DEFAULT 1000,
    "next_step_id" TEXT,
    "on_failure_step_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "journey_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_step_notifications" (
    "id" TEXT NOT NULL,
    "step_id" TEXT NOT NULL,
    "channel" "JourneyNotificationChannel" NOT NULL,
    "trigger_on" "NotificationTriggerCondition" NOT NULL DEFAULT 'ALWAYS',
    "is_enabled" BOOLEAN NOT NULL DEFAULT true,
    "config" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "journey_step_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_trigger_notifications" (
    "id" TEXT NOT NULL,
    "journey_id" TEXT NOT NULL,
    "channel" "JourneyNotificationChannel" NOT NULL,
    "trigger_on" "NotificationTriggerCondition" NOT NULL DEFAULT 'ALWAYS',
    "is_enabled" BOOLEAN NOT NULL DEFAULT true,
    "config" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "journey_trigger_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_executions" (
    "id" TEXT NOT NULL,
    "journey_id" TEXT NOT NULL,
    "application_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "status" "JourneyExecutionStatus" NOT NULL DEFAULT 'PENDING',
    "current_step_id" TEXT,
    "journey_version" INTEGER NOT NULL,
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "error" TEXT,
    "error_code" TEXT,
    "context" JSONB NOT NULL DEFAULT '{}',
    "retry_count" INTEGER NOT NULL DEFAULT 0,
    "triggered_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "journey_executions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_step_executions" (
    "id" TEXT NOT NULL,
    "execution_id" TEXT NOT NULL,
    "step_id" TEXT NOT NULL,
    "status" "JourneyStepExecutionStatus" NOT NULL DEFAULT 'PENDING',
    "started_at" TIMESTAMP(3),
    "completed_at" TIMESTAMP(3),
    "input" JSONB NOT NULL DEFAULT '{}',
    "output" JSONB,
    "error" TEXT,
    "error_code" TEXT,
    "retry_count" INTEGER NOT NULL DEFAULT 0,
    "last_retry_at" TIMESTAMP(3),
    "duration_ms" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "journey_step_executions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journey_events" (
    "id" TEXT NOT NULL,
    "action" "JourneyEventAction" NOT NULL,
    "journey_id" TEXT,
    "execution_id" TEXT,
    "step_id" TEXT,
    "organization_id" TEXT NOT NULL,
    "user_id" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "journey_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "journeys_organization_id_status_idx" ON "journeys"("organization_id", "status");

-- CreateIndex
CREATE INDEX "journeys_organization_id_triggerType_idx" ON "journeys"("organization_id", "triggerType");

-- CreateIndex
CREATE INDEX "journeys_status_triggerType_idx" ON "journeys"("status", "triggerType");

-- CreateIndex
CREATE INDEX "journeys_deleted_at_idx" ON "journeys"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "journeys_organization_id_name_deleted_at_key" ON "journeys"("organization_id", "name", "deleted_at");

-- CreateIndex
CREATE INDEX "journey_job_postings_job_posting_id_idx" ON "journey_job_postings"("job_posting_id");

-- CreateIndex
CREATE UNIQUE INDEX "journey_job_postings_journey_id_job_posting_id_key" ON "journey_job_postings"("journey_id", "job_posting_id");

-- CreateIndex
CREATE INDEX "journey_steps_journey_id_order_index_idx" ON "journey_steps"("journey_id", "order_index");

-- CreateIndex
CREATE INDEX "journey_steps_journey_id_deleted_at_idx" ON "journey_steps"("journey_id", "deleted_at");

-- CreateIndex
CREATE INDEX "journey_steps_type_idx" ON "journey_steps"("type");

-- CreateIndex
CREATE INDEX "journey_step_notifications_step_id_idx" ON "journey_step_notifications"("step_id");

-- CreateIndex
CREATE INDEX "journey_step_notifications_channel_idx" ON "journey_step_notifications"("channel");

-- CreateIndex
CREATE INDEX "journey_trigger_notifications_journey_id_idx" ON "journey_trigger_notifications"("journey_id");

-- CreateIndex
CREATE INDEX "journey_executions_journey_id_status_idx" ON "journey_executions"("journey_id", "status");

-- CreateIndex
CREATE INDEX "journey_executions_application_id_idx" ON "journey_executions"("application_id");

-- CreateIndex
CREATE INDEX "journey_executions_organization_id_status_idx" ON "journey_executions"("organization_id", "status");

-- CreateIndex
CREATE INDEX "journey_executions_status_started_at_idx" ON "journey_executions"("status", "started_at");

-- CreateIndex
CREATE INDEX "journey_executions_deleted_at_idx" ON "journey_executions"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "journey_executions_journey_id_application_id_deleted_at_key" ON "journey_executions"("journey_id", "application_id", "deleted_at");

-- CreateIndex
CREATE INDEX "journey_step_executions_execution_id_status_idx" ON "journey_step_executions"("execution_id", "status");

-- CreateIndex
CREATE INDEX "journey_step_executions_step_id_idx" ON "journey_step_executions"("step_id");

-- CreateIndex
CREATE INDEX "journey_step_executions_status_started_at_idx" ON "journey_step_executions"("status", "started_at");

-- CreateIndex
CREATE INDEX "journey_step_executions_deleted_at_idx" ON "journey_step_executions"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "journey_step_executions_execution_id_step_id_key" ON "journey_step_executions"("execution_id", "step_id");

-- CreateIndex
CREATE INDEX "journey_events_journey_id_action_idx" ON "journey_events"("journey_id", "action");

-- CreateIndex
CREATE INDEX "journey_events_execution_id_idx" ON "journey_events"("execution_id");

-- CreateIndex
CREATE INDEX "journey_events_organization_id_action_idx" ON "journey_events"("organization_id", "action");

-- CreateIndex
CREATE INDEX "journey_events_user_id_idx" ON "journey_events"("user_id");

-- CreateIndex
CREATE INDEX "journey_events_created_at_idx" ON "journey_events"("created_at");

-- CreateIndex
CREATE INDEX "journey_events_deleted_at_idx" ON "journey_events"("deleted_at");

-- AddForeignKey
ALTER TABLE "journeys" ADD CONSTRAINT "journeys_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journeys" ADD CONSTRAINT "journeys_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journeys" ADD CONSTRAINT "journeys_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_job_postings" ADD CONSTRAINT "journey_job_postings_journey_id_fkey" FOREIGN KEY ("journey_id") REFERENCES "journeys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_job_postings" ADD CONSTRAINT "journey_job_postings_job_posting_id_fkey" FOREIGN KEY ("job_posting_id") REFERENCES "job_postings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_steps" ADD CONSTRAINT "journey_steps_journey_id_fkey" FOREIGN KEY ("journey_id") REFERENCES "journeys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_step_notifications" ADD CONSTRAINT "journey_step_notifications_step_id_fkey" FOREIGN KEY ("step_id") REFERENCES "journey_steps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_trigger_notifications" ADD CONSTRAINT "journey_trigger_notifications_journey_id_fkey" FOREIGN KEY ("journey_id") REFERENCES "journeys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_executions" ADD CONSTRAINT "journey_executions_journey_id_fkey" FOREIGN KEY ("journey_id") REFERENCES "journeys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_executions" ADD CONSTRAINT "journey_executions_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_executions" ADD CONSTRAINT "journey_executions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_executions" ADD CONSTRAINT "journey_executions_triggered_by_id_fkey" FOREIGN KEY ("triggered_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_step_executions" ADD CONSTRAINT "journey_step_executions_execution_id_fkey" FOREIGN KEY ("execution_id") REFERENCES "journey_executions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_step_executions" ADD CONSTRAINT "journey_step_executions_step_id_fkey" FOREIGN KEY ("step_id") REFERENCES "journey_steps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_events" ADD CONSTRAINT "journey_events_journey_id_fkey" FOREIGN KEY ("journey_id") REFERENCES "journeys"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_events" ADD CONSTRAINT "journey_events_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_events" ADD CONSTRAINT "journey_events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "email_template_org_name_unique" RENAME TO "email_templates_organization_id_name_deleted_at_key";
