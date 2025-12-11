/*
  Warnings:

  - Added the required column `updated_at` to the `journey_job_postings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "journey_job_postings" ADD COLUMN     "deleted_at" TIMESTAMP(3),
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE INDEX "journey_job_postings_deleted_at_idx" ON "journey_job_postings"("deleted_at");
