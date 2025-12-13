-- CreateIndex: Partial unique constraint for active journey executions
-- This prevents race conditions (TOCTOU) when checking for duplicate executions
-- Only one active (PENDING, RUNNING, PAUSED) execution per journey+application is allowed

CREATE UNIQUE INDEX "unique_active_journey_execution"
ON "journey_executions" ("journey_id", "application_id")
WHERE "deleted_at" IS NULL
  AND "status" IN ('PENDING', 'RUNNING', 'PAUSED');
