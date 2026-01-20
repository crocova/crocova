/*
  Warnings:

  - A unique constraint covering the columns `[job_posting_id,question_group_id]` on the table `job_posting_question_group_references` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "job_posting_question_group_references_job_posting_id_questi_key" ON "job_posting_question_group_references"("job_posting_id", "question_group_id");

-- CreateIndex
CREATE INDEX "scheduled_interviews_status_scheduled_at_deleted_at_idx" ON "scheduled_interviews"("status", "scheduled_at", "deleted_at");
