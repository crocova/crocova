-- CreateEnum
CREATE TYPE "CareerPageVersionChangeType" AS ENUM ('UPDATE', 'PUBLISH', 'UNPUBLISH');

-- AlterTable
ALTER TABLE "career_pages" ALTER COLUMN "sections_order" SET DEFAULT '["hero", "about", "perks", "jobs", "social"]';

-- CreateTable
CREATE TABLE "career_page_versions" (
    "id" TEXT NOT NULL,
    "career_page_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "version_number" INTEGER NOT NULL,
    "status" "CareerPageStatus" NOT NULL,
    "sections_order" JSONB,
    "primary_color" TEXT,
    "secondary_color" TEXT,
    "hero_image_url" TEXT,
    "hero_overlay_color" TEXT,
    "hero_overlay_opacity" DOUBLE PRECISION,
    "hero_headline" TEXT,
    "hero_subheadline" TEXT,
    "hero_logo_position" TEXT,
    "hero_logo_size" TEXT,
    "hero_show_headline" BOOLEAN NOT NULL DEFAULT true,
    "hero_show_background" BOOLEAN NOT NULL DEFAULT true,
    "about_title" TEXT,
    "about_content" TEXT,
    "ga_tracking_id" TEXT,
    "custom_head_code" TEXT,
    "custom_body_code" TEXT,
    "social_links" JSONB,
    "jobs_show_search" BOOLEAN NOT NULL DEFAULT true,
    "perks_snapshot" JSONB,
    "change_type" "CareerPageVersionChangeType" NOT NULL,
    "change_summary" TEXT,
    "user_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "career_page_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "career_page_versions_career_page_id_idx" ON "career_page_versions"("career_page_id");

-- CreateIndex
CREATE INDEX "career_page_versions_organization_id_idx" ON "career_page_versions"("organization_id");

-- CreateIndex
CREATE INDEX "career_page_versions_created_at_idx" ON "career_page_versions"("created_at");

-- AddForeignKey
ALTER TABLE "career_page_versions" ADD CONSTRAINT "career_page_versions_career_page_id_fkey" FOREIGN KEY ("career_page_id") REFERENCES "career_pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_page_versions" ADD CONSTRAINT "career_page_versions_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_page_versions" ADD CONSTRAINT "career_page_versions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
