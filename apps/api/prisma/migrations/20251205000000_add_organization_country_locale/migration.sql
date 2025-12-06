-- AlterTable
ALTER TABLE "organizations" ADD COLUMN "country_id" INTEGER NOT NULL;
ALTER TABLE "organizations" ADD COLUMN "default_locale" TEXT NOT NULL DEFAULT 'en';

-- CreateIndex
CREATE INDEX "organizations_country_id_idx" ON "organizations"("country_id");

-- AddForeignKey
ALTER TABLE "organizations" ADD CONSTRAINT "organizations_country_id_fkey" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
