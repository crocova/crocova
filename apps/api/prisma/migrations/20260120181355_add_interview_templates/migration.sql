-- CreateTable
CREATE TABLE "interview_templates" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "department_id" TEXT,
    "duration" INTEGER NOT NULL,
    "format" "InterviewFormat" NOT NULL,
    "interviewer_count" INTEGER NOT NULL DEFAULT 1,
    "interviewer_slots" JSONB NOT NULL DEFAULT '[]',
    "enable_self_scheduling" BOOLEAN NOT NULL DEFAULT true,
    "scheduling_window_days" INTEGER NOT NULL DEFAULT 14,
    "buffer_minutes" INTEGER NOT NULL DEFAULT 15,
    "allow_reschedule" BOOLEAN NOT NULL DEFAULT true,
    "max_reschedules" INTEGER NOT NULL DEFAULT 2,
    "reschedule_deadline_hours" INTEGER NOT NULL DEFAULT 24,
    "reminders" JSONB NOT NULL DEFAULT '[]',
    "meeting_description" TEXT,
    "email_template_id" TEXT,
    "email_sender_account_id" TEXT,
    "created_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "interview_templates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "interview_templates_organization_id_idx" ON "interview_templates"("organization_id");

-- CreateIndex
CREATE INDEX "interview_templates_department_id_idx" ON "interview_templates"("department_id");

-- CreateIndex
CREATE INDEX "interview_templates_deleted_at_idx" ON "interview_templates"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "interview_templates_organization_id_name_deleted_at_key" ON "interview_templates"("organization_id", "name", "deleted_at");

-- AddForeignKey
ALTER TABLE "interview_templates" ADD CONSTRAINT "interview_templates_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interview_templates" ADD CONSTRAINT "interview_templates_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
