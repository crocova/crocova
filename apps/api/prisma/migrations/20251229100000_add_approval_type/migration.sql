-- CreateEnum: ApprovalType (pre-execution vs post-execution)
CREATE TYPE "ApprovalType" AS ENUM ('MANUAL_EXECUTION', 'HUMAN_REVIEW');

-- AlterTable: Add approval_type column to journey_approval_decisions
ALTER TABLE "journey_approval_decisions"
  ADD COLUMN "approval_type" "ApprovalType" NOT NULL DEFAULT 'MANUAL_EXECUTION';
