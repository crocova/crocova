-- AlterTable: Add templateId and template-derived config to ScheduledInterview
ALTER TABLE "scheduled_interviews" ADD COLUMN "template_id" TEXT;
ALTER TABLE "scheduled_interviews" ADD COLUMN "buffer_minutes" INTEGER;
ALTER TABLE "scheduled_interviews" ADD COLUMN "scheduling_window_days" INTEGER;
ALTER TABLE "scheduled_interviews" ADD COLUMN "reschedule_deadline_hours" INTEGER;

-- CreateIndex
CREATE INDEX "scheduled_interviews_template_id_idx" ON "scheduled_interviews"("template_id");

-- AddForeignKey
ALTER TABLE "scheduled_interviews" ADD CONSTRAINT "scheduled_interviews_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "interview_templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;
