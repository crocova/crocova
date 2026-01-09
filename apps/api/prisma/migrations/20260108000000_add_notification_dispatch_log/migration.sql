-- CreateEnum
CREATE TYPE "NotificationDispatchStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');

-- CreateTable
CREATE TABLE "notification_dispatch_log" (
    "id" TEXT NOT NULL,
    "notification_id" TEXT NOT NULL,
    "execution_id" TEXT NOT NULL,
    "step_execution_id" TEXT,
    "trigger_condition" "NotificationTriggerCondition" NOT NULL,
    "recipient_email" TEXT NOT NULL,
    "status" "NotificationDispatchStatus" NOT NULL DEFAULT 'PENDING',
    "message_id" TEXT,
    "error_message" TEXT,
    "sent_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_dispatch_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "notification_dispatch_log_execution_id_idx" ON "notification_dispatch_log"("execution_id");

-- CreateIndex
CREATE INDEX "notification_dispatch_log_status_idx" ON "notification_dispatch_log"("status");

-- CreateIndex (unique constraint for idempotency)
CREATE UNIQUE INDEX "notification_dispatch_log_notification_id_execution_id_key" ON "notification_dispatch_log"("notification_id", "execution_id");

-- AddForeignKey
ALTER TABLE "notification_dispatch_log" ADD CONSTRAINT "notification_dispatch_log_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "journey_step_notifications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_dispatch_log" ADD CONSTRAINT "notification_dispatch_log_execution_id_fkey" FOREIGN KEY ("execution_id") REFERENCES "journey_executions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
