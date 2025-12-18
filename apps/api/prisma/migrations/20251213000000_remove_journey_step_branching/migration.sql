-- Remove branching columns from journey_steps table
-- Simplifies execution model to linear-only flow (by orderIndex)
-- If a step fails after retries exhausted, the journey fails

ALTER TABLE "journey_steps" DROP COLUMN IF EXISTS "next_step_id";
ALTER TABLE "journey_steps" DROP COLUMN IF EXISTS "on_failure_step_id";
