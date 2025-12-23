-- CreateEnum
CREATE TYPE "ApprovalDecision" AS ENUM ('APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "journey_approval_decisions" (
    "id" TEXT NOT NULL,
    "step_execution_id" TEXT NOT NULL,
    "execution_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "decision" "ApprovalDecision" NOT NULL,
    "notes" TEXT,
    "decided_by_id" TEXT NOT NULL,
    "decided_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "journey_approval_decisions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "journey_approval_decisions_step_execution_id_idx" ON "journey_approval_decisions"("step_execution_id");

-- CreateIndex
CREATE INDEX "journey_approval_decisions_execution_id_idx" ON "journey_approval_decisions"("execution_id");

-- CreateIndex
CREATE INDEX "journey_approval_decisions_organization_id_idx" ON "journey_approval_decisions"("organization_id");

-- CreateIndex
CREATE INDEX "journey_approval_decisions_decided_by_id_idx" ON "journey_approval_decisions"("decided_by_id");

-- AddForeignKey
ALTER TABLE "journey_approval_decisions" ADD CONSTRAINT "journey_approval_decisions_step_execution_id_fkey" FOREIGN KEY ("step_execution_id") REFERENCES "journey_step_executions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_approval_decisions" ADD CONSTRAINT "journey_approval_decisions_execution_id_fkey" FOREIGN KEY ("execution_id") REFERENCES "journey_executions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_approval_decisions" ADD CONSTRAINT "journey_approval_decisions_decided_by_id_fkey" FOREIGN KEY ("decided_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journey_approval_decisions" ADD CONSTRAINT "journey_approval_decisions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
