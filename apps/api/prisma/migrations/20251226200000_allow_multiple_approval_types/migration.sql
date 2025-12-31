-- Allow both manual approval and override review decisions for the same step execution
-- Previously only one decision was allowed per step execution
-- Now one decision per type (is_override = false for manual approval, is_override = true for override review)

-- Drop the old unique constraint (step_execution_id only)
DROP INDEX "journey_approval_decisions_step_execution_id_key";

-- Create new composite unique constraint (step_execution_id + is_override)
-- This allows:
--   1. One manual approval decision (is_override = false)
--   2. One override review decision (is_override = true)
-- Both can exist for the same step execution
CREATE UNIQUE INDEX "journey_approval_decisions_step_execution_id_is_override_key" ON "journey_approval_decisions"("step_execution_id", "is_override");
