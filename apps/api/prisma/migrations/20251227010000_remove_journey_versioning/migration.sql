-- Remove unused versioning fields
-- These fields were stored but never used for any logic

ALTER TABLE "journeys" DROP COLUMN "version";
ALTER TABLE "journey_executions" DROP COLUMN "journey_version";
