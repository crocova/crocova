-- AlterTable: Add timestamps to job_posting_question_group_references
-- First add columns with defaults for existing rows, then remove the default

-- Add deleted_at (nullable, no special handling needed)
ALTER TABLE "job_posting_question_group_references" ADD COLUMN "deleted_at" TIMESTAMP(3);

-- Add updated_at with default NOW() for existing rows
ALTER TABLE "job_posting_question_group_references" ADD COLUMN "updated_at" TIMESTAMP(3) NOT NULL DEFAULT NOW();

-- Remove the default (Prisma will use @updatedAt to manage this)
ALTER TABLE "job_posting_question_group_references" ALTER COLUMN "updated_at" DROP DEFAULT;
