/*
  Warnings:

  - You are about to drop the column `billingEmail` on the `organizations` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "organizations" DROP COLUMN "billingEmail",
ADD COLUMN     "billing_email" TEXT;

-- AddForeignKey
ALTER TABLE "job_posting_events" ADD CONSTRAINT "job_posting_events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
