-- Add missing timestamp fields to NotificationDispatchLog
ALTER TABLE "notification_dispatch_log" ADD COLUMN "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "notification_dispatch_log" ADD COLUMN "deleted_at" TIMESTAMP(3);

-- Add missing timestamp fields to Timezone
ALTER TABLE "timezones" ADD COLUMN "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "timezones" ADD COLUMN "deleted_at" TIMESTAMP(3);
