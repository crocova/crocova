-- Remove unused input column from journey_step_executions
-- This column was always set to '{}' and never used

ALTER TABLE "journey_step_executions" DROP COLUMN "input";
