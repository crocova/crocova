-- Drop the existing unique index that includes deleted_at
-- This index doesn't properly enforce uniqueness for active records (deleted_at = NULL)
-- because PostgreSQL treats NULL values as distinct
DROP INDEX "job_question_groups_organization_id_name_deleted_at_key";

-- Create a partial unique index that only applies to active (non-deleted) records
-- This ensures that no two active records can have the same name within an organization
CREATE UNIQUE INDEX "job_question_groups_organization_id_name_active_key"
ON "job_question_groups"("organization_id", "name")
WHERE "deleted_at" IS NULL;
