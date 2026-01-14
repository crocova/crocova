-- AlterTable
ALTER TABLE "applications" ADD COLUMN     "form_fields_snapshot" JSONB NOT NULL DEFAULT '[]';

-- CreateTable
CREATE TABLE "job_posting_question_group_references" (
    "id" TEXT NOT NULL,
    "job_posting_id" TEXT NOT NULL,
    "question_group_id" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_posting_question_group_references_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "job_posting_question_group_references_job_posting_id_idx" ON "job_posting_question_group_references"("job_posting_id");

-- CreateIndex
CREATE INDEX "job_posting_question_group_references_question_group_id_idx" ON "job_posting_question_group_references"("question_group_id");

-- CreateIndex
CREATE UNIQUE INDEX "job_posting_question_group_references_job_posting_id_questi_key" ON "job_posting_question_group_references"("job_posting_id", "question_group_id");

-- AddForeignKey
ALTER TABLE "job_posting_question_group_references" ADD CONSTRAINT "job_posting_question_group_references_job_posting_id_fkey" FOREIGN KEY ("job_posting_id") REFERENCES "job_postings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_posting_question_group_references" ADD CONSTRAINT "job_posting_question_group_references_question_group_id_fkey" FOREIGN KEY ("question_group_id") REFERENCES "job_question_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
