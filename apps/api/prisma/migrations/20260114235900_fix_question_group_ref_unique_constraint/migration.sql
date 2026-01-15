-- DropIndex: Remove the unconditional unique index
-- This index violates when soft-deleted records exist and we try to re-insert the same pair
DROP INDEX IF EXISTS "job_posting_question_group_references_job_posting_id_questi_key";

-- CreateIndex: Create a partial unique index that respects soft-deletes
-- This ensures uniqueness only for active (non-deleted) records
-- Soft-deleted records can have duplicate (job_posting_id, question_group_id) pairs
CREATE UNIQUE INDEX "job_posting_question_group_references_active_key"
ON "job_posting_question_group_references"("job_posting_id", "question_group_id")
WHERE "deleted_at" IS NULL;
