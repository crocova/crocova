-- AlterTable
ALTER TABLE "journey_approval_decisions" ADD COLUMN     "is_override" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "original_score" DOUBLE PRECISION,
ADD COLUMN     "score_threshold" DOUBLE PRECISION,
ADD COLUMN     "step_output_snapshot" JSONB;

-- CreateIndex
CREATE INDEX "journey_approval_decisions_is_override_idx" ON "journey_approval_decisions"("is_override");
