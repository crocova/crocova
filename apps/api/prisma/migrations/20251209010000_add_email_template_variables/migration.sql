-- AlterTable
ALTER TABLE "email_templates" ADD COLUMN "variables" TEXT[] DEFAULT ARRAY[]::TEXT[];
