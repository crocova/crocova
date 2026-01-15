-- CreateEnum
CREATE TYPE "JobPostingVersionChangeType" AS ENUM ('UPDATE', 'PUBLISH', 'CLOSE', 'DRAFT');

-- CreateTable
CREATE TABLE "job_posting_versions" (
    "id" TEXT NOT NULL,
    "job_posting_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "version_number" INTEGER NOT NULL,
    "status" "JobPostingStatus" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "internal_notes" TEXT,
    "department_id" TEXT,
    "fixed_fields" JSONB NOT NULL,
    "fixed_fields_order" JSONB NOT NULL,
    "custom_fields" JSONB NOT NULL,
    "preview_layout" "PreviewLayout" NOT NULL,
    "fast_track" BOOLEAN NOT NULL,
    "locations_snapshot" JSONB,
    "question_group_references_snapshot" JSONB,
    "change_type" "JobPostingVersionChangeType" NOT NULL,
    "change_summary" TEXT,
    "user_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "job_posting_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "job_posting_versions_job_posting_id_idx" ON "job_posting_versions"("job_posting_id");

-- CreateIndex
CREATE INDEX "job_posting_versions_organization_id_idx" ON "job_posting_versions"("organization_id");

-- CreateIndex
CREATE INDEX "job_posting_versions_created_at_idx" ON "job_posting_versions"("created_at");

-- CreateIndex
CREATE INDEX "job_posting_versions_deleted_at_idx" ON "job_posting_versions"("deleted_at");

-- AddForeignKey
ALTER TABLE "job_posting_versions" ADD CONSTRAINT "job_posting_versions_job_posting_id_fkey" FOREIGN KEY ("job_posting_id") REFERENCES "job_postings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_posting_versions" ADD CONSTRAINT "job_posting_versions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_posting_versions" ADD CONSTRAINT "job_posting_versions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
