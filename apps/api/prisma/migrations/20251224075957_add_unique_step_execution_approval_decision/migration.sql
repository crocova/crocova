/*
  Warnings:

  - A unique constraint covering the columns `[step_execution_id]` on the table `journey_approval_decisions` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updated_at` to the `journey_approval_decisions` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "journey_approval_decisions_step_execution_id_idx";

-- AlterTable
ALTER TABLE "journey_approval_decisions" ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "journey_approval_decisions_step_execution_id_key" ON "journey_approval_decisions"("step_execution_id");
