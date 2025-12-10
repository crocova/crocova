-- CreateEnum
CREATE TYPE "EmailTemplateCategory" AS ENUM ('WELCOME', 'FOLLOW_UP', 'REMINDER', 'CONFIRMATION', 'REJECTION', 'INTERVIEW_INVITATION', 'CUSTOM');

-- CreateEnum
CREATE TYPE "EmailTemplateStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "EmailTemplateEventAction" AS ENUM ('CREATED', 'UPDATED', 'STATUS_CHANGED', 'PUBLISHED', 'ARCHIVED', 'RESTORED', 'DELETED', 'SENT');

-- CreateTable
CREATE TABLE "email_templates" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "category" "EmailTemplateCategory" NOT NULL DEFAULT 'CUSTOM',
    "status" "EmailTemplateStatus" NOT NULL DEFAULT 'DRAFT',
    "description" TEXT,
    "created_by_id" TEXT NOT NULL,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "email_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_template_usages" (
    "id" TEXT NOT NULL,
    "template_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "application_id" TEXT,
    "recipient_email" TEXT NOT NULL,
    "recipient_name" TEXT,
    "rendered_subject" TEXT NOT NULL,
    "rendered_body" TEXT NOT NULL,
    "sent_by_id" TEXT NOT NULL,
    "sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "email_template_usages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_template_events" (
    "id" TEXT NOT NULL,
    "action" "EmailTemplateEventAction" NOT NULL,
    "template_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "email_template_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "email_templates_organization_id_status_idx" ON "email_templates"("organization_id", "status");

-- CreateIndex
CREATE INDEX "email_templates_organization_id_category_idx" ON "email_templates"("organization_id", "category");

-- CreateIndex
CREATE INDEX "email_templates_created_by_id_idx" ON "email_templates"("created_by_id");

-- CreateIndex
CREATE INDEX "email_templates_deleted_at_idx" ON "email_templates"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "email_template_org_name_unique" ON "email_templates"("organization_id", "name", "deleted_at");

-- CreateIndex
CREATE INDEX "email_template_usages_template_id_idx" ON "email_template_usages"("template_id");

-- CreateIndex
CREATE INDEX "email_template_usages_organization_id_sent_at_idx" ON "email_template_usages"("organization_id", "sent_at");

-- CreateIndex
CREATE INDEX "email_template_usages_application_id_idx" ON "email_template_usages"("application_id");

-- CreateIndex
CREATE INDEX "email_template_usages_deleted_at_idx" ON "email_template_usages"("deleted_at");

-- CreateIndex
CREATE INDEX "email_template_events_template_id_idx" ON "email_template_events"("template_id");

-- CreateIndex
CREATE INDEX "email_template_events_organization_id_action_idx" ON "email_template_events"("organization_id", "action");

-- CreateIndex
CREATE INDEX "email_template_events_user_id_idx" ON "email_template_events"("user_id");

-- CreateIndex
CREATE INDEX "email_template_events_created_at_idx" ON "email_template_events"("created_at");

-- CreateIndex
CREATE INDEX "email_template_events_deleted_at_idx" ON "email_template_events"("deleted_at");

-- AddForeignKey
ALTER TABLE "email_templates" ADD CONSTRAINT "email_templates_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_templates" ADD CONSTRAINT "email_templates_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_templates" ADD CONSTRAINT "email_templates_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_template_usages" ADD CONSTRAINT "email_template_usages_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "email_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_template_usages" ADD CONSTRAINT "email_template_usages_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_template_usages" ADD CONSTRAINT "email_template_usages_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_template_usages" ADD CONSTRAINT "email_template_usages_sent_by_id_fkey" FOREIGN KEY ("sent_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_template_events" ADD CONSTRAINT "email_template_events_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "email_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_template_events" ADD CONSTRAINT "email_template_events_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "email_template_events" ADD CONSTRAINT "email_template_events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
