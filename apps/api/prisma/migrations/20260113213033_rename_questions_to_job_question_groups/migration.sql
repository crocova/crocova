/*
  Warnings:

  - You are about to drop the `questions` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "questions" DROP CONSTRAINT "questions_created_by_id_fkey";

-- DropForeignKey
ALTER TABLE "questions" DROP CONSTRAINT "questions_organization_id_fkey";

-- DropTable
DROP TABLE "questions";

-- CreateTable
CREATE TABLE "job_question_groups" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "questions" JSONB NOT NULL DEFAULT '[]',
    "created_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "job_question_groups_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "job_question_groups_organization_id_idx" ON "job_question_groups"("organization_id");

-- CreateIndex
CREATE INDEX "job_question_groups_deleted_at_idx" ON "job_question_groups"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "job_question_groups_organization_id_name_deleted_at_key" ON "job_question_groups"("organization_id", "name", "deleted_at");

-- AddForeignKey
ALTER TABLE "job_question_groups" ADD CONSTRAINT "job_question_groups_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_question_groups" ADD CONSTRAINT "job_question_groups_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
