-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('PENDING', 'REVIEWING', 'INTERVIEW', 'OFFERED', 'REJECTED', 'HIRED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "ApplicationEventAction" AS ENUM ('APPLICATION_CREATED', 'APPLICATION_UPDATED', 'STATUS_CHANGED', 'NOTE_ADDED', 'RESUME_UPLOADED', 'DOCUMENT_ADDED', 'INTERVIEW_SCHEDULED', 'OFFER_SENT', 'OFFER_ACCEPTED', 'OFFER_DECLINED', 'APPLICATION_WITHDRAWN');

-- CreateTable
CREATE TABLE "applicants" (
    "id" TEXT NOT NULL,
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "profile_data" JSONB NOT NULL DEFAULT '{}',
    "resume_url" TEXT,
    "resume_file_name" TEXT,
    "source" TEXT,
    "source_detail" TEXT,
    "gdpr_consent" BOOLEAN NOT NULL DEFAULT false,
    "gdpr_consent_at" TIMESTAMP(3),
    "marketing_consent" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "applicants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "applications" (
    "id" TEXT NOT NULL,
    "applicant_id" TEXT NOT NULL,
    "job_posting_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "form_responses" JSONB NOT NULL DEFAULT '{}',
    "resume_url" TEXT,
    "resume_file_name" TEXT,
    "cover_letter" TEXT,
    "documents" JSONB NOT NULL DEFAULT '[]',
    "internal_notes" TEXT,
    "evaluation_data" JSONB NOT NULL DEFAULT '{}',
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewed_at" TIMESTAMP(3),
    "interviewed_at" TIMESTAMP(3),
    "offered_at" TIMESTAMP(3),
    "decided_at" TIMESTAMP(3),
    "referred_by" TEXT,
    "referral_source" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_events" (
    "id" TEXT NOT NULL,
    "action" "ApplicationEventAction" NOT NULL,
    "application_id" TEXT NOT NULL,
    "user_id" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "application_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "applicants_email_key" ON "applicants"("email");

-- CreateIndex
CREATE INDEX "applicants_email_idx" ON "applicants"("email");

-- CreateIndex
CREATE INDEX "applicants_deleted_at_idx" ON "applicants"("deleted_at");

-- CreateIndex
CREATE INDEX "applicants_last_name_first_name_idx" ON "applicants"("last_name", "first_name");

-- CreateIndex
CREATE INDEX "applicants_created_at_idx" ON "applicants"("created_at");

-- CreateIndex
CREATE INDEX "applications_applicant_id_idx" ON "applications"("applicant_id");

-- CreateIndex
CREATE INDEX "applications_job_posting_id_idx" ON "applications"("job_posting_id");

-- CreateIndex
CREATE INDEX "applications_organization_id_idx" ON "applications"("organization_id");

-- CreateIndex
CREATE INDEX "applications_status_idx" ON "applications"("status");

-- CreateIndex
CREATE INDEX "applications_deleted_at_idx" ON "applications"("deleted_at");

-- CreateIndex
CREATE INDEX "applications_submitted_at_idx" ON "applications"("submitted_at");

-- CreateIndex
CREATE INDEX "applications_organization_id_status_idx" ON "applications"("organization_id", "status");

-- CreateIndex
CREATE INDEX "applications_job_posting_id_status_idx" ON "applications"("job_posting_id", "status");

-- CreateIndex
CREATE INDEX "applications_organization_id_submitted_at_idx" ON "applications"("organization_id", "submitted_at");

-- CreateIndex
CREATE UNIQUE INDEX "applications_applicant_id_job_posting_id_key" ON "applications"("applicant_id", "job_posting_id");

-- CreateIndex
CREATE INDEX "application_events_application_id_idx" ON "application_events"("application_id");

-- CreateIndex
CREATE INDEX "application_events_user_id_idx" ON "application_events"("user_id");

-- CreateIndex
CREATE INDEX "application_events_action_idx" ON "application_events"("action");

-- CreateIndex
CREATE INDEX "application_events_created_at_idx" ON "application_events"("created_at");

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_applicant_id_fkey" FOREIGN KEY ("applicant_id") REFERENCES "applicants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_job_posting_id_fkey" FOREIGN KEY ("job_posting_id") REFERENCES "job_postings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_events" ADD CONSTRAINT "application_events_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_events" ADD CONSTRAINT "application_events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
