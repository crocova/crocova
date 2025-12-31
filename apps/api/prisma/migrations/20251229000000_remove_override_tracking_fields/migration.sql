-- Remove override tracking fields from journey_approval_decisions
-- These fields are no longer needed as CV analysis now requires human review for all candidates

-- Drop the existing unique constraint that includes is_override
DROP INDEX IF EXISTS "journey_approval_decisions_step_execution_id_is_override_key";

-- Drop the is_override index
DROP INDEX IF EXISTS "journey_approval_decisions_is_override_idx";

-- Remove the override tracking columns
ALTER TABLE "journey_approval_decisions" DROP COLUMN IF EXISTS "is_override";
ALTER TABLE "journey_approval_decisions" DROP COLUMN IF EXISTS "original_score";
ALTER TABLE "journey_approval_decisions" DROP COLUMN IF EXISTS "score_threshold";
ALTER TABLE "journey_approval_decisions" DROP COLUMN IF EXISTS "step_output_snapshot";

-- Add new unique constraint on just step_execution_id (one decision per step)
CREATE UNIQUE INDEX "journey_approval_decisions_step_execution_id_key" ON "journey_approval_decisions"("step_execution_id");
