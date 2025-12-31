-- Add APPLICATION_RECEIVED to JourneyStepType enum
ALTER TYPE "JourneyStepType" ADD VALUE 'APPLICATION_RECEIVED';

-- Add isTriggerStep column to journey_steps
ALTER TABLE "journey_steps" ADD COLUMN "is_trigger_step" BOOLEAN NOT NULL DEFAULT false;

-- Create index for quickly finding trigger steps
CREATE INDEX "journey_steps_is_trigger_step_idx" ON "journey_steps"("journey_id") WHERE "is_trigger_step" = true;

-- Drop the old journey_trigger_notifications table (no prod data)
DROP TABLE IF EXISTS "journey_trigger_notifications";
