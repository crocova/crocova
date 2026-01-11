-- CreateEnum
CREATE TYPE "CareerPageStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "CareerPageTemplate" AS ENUM ('SIMPLE', 'BOLD');

-- CreateEnum
CREATE TYPE "GalleryItemType" AS ENUM ('IMAGE', 'VIDEO');

-- AlterTable
ALTER TABLE "notification_dispatch_log" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "timezones" ALTER COLUMN "updated_at" DROP DEFAULT;

-- CreateTable
CREATE TABLE "career_pages" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "status" "CareerPageStatus" NOT NULL DEFAULT 'DRAFT',
    "template" "CareerPageTemplate" NOT NULL DEFAULT 'BOLD',
    "sections_order" JSONB NOT NULL DEFAULT '["hero", "about", "perks", "testimonials", "gallery", "jobs", "social"]',
    "primary_color" TEXT,
    "secondary_color" TEXT,
    "hero_image_url" TEXT,
    "hero_overlay_color" TEXT,
    "hero_overlay_opacity" DOUBLE PRECISION DEFAULT 0.5,
    "hero_headline" TEXT,
    "hero_subheadline" TEXT,
    "hero_cta_text" TEXT,
    "hero_cta_url" TEXT,
    "about_title" TEXT,
    "about_content" TEXT,
    "ga_tracking_id" TEXT,
    "custom_head_code" TEXT,
    "custom_body_code" TEXT,
    "social_links" JSONB DEFAULT '{}',
    "jobs_group_by" TEXT,
    "jobs_show_search" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "career_pages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "career_page_perks" (
    "id" TEXT NOT NULL,
    "career_page_id" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "career_page_perks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "career_page_testimonials" (
    "id" TEXT NOT NULL,
    "career_page_id" TEXT NOT NULL,
    "employee_name" TEXT NOT NULL,
    "employee_role" TEXT,
    "employee_photo" TEXT,
    "quote" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "career_page_testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "career_page_gallery_items" (
    "id" TEXT NOT NULL,
    "career_page_id" TEXT NOT NULL,
    "type" "GalleryItemType" NOT NULL,
    "url" TEXT NOT NULL,
    "caption" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "career_page_gallery_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "career_pages_organization_id_key" ON "career_pages"("organization_id");

-- CreateIndex
CREATE INDEX "career_pages_status_idx" ON "career_pages"("status");

-- CreateIndex
CREATE INDEX "career_pages_deleted_at_idx" ON "career_pages"("deleted_at");

-- CreateIndex
CREATE INDEX "career_page_perks_career_page_id_idx" ON "career_page_perks"("career_page_id");

-- CreateIndex
CREATE INDEX "career_page_perks_order_idx" ON "career_page_perks"("order");

-- CreateIndex
CREATE INDEX "career_page_perks_deleted_at_idx" ON "career_page_perks"("deleted_at");

-- CreateIndex
CREATE INDEX "career_page_testimonials_career_page_id_idx" ON "career_page_testimonials"("career_page_id");

-- CreateIndex
CREATE INDEX "career_page_testimonials_order_idx" ON "career_page_testimonials"("order");

-- CreateIndex
CREATE INDEX "career_page_testimonials_deleted_at_idx" ON "career_page_testimonials"("deleted_at");

-- CreateIndex
CREATE INDEX "career_page_gallery_items_career_page_id_idx" ON "career_page_gallery_items"("career_page_id");

-- CreateIndex
CREATE INDEX "career_page_gallery_items_order_idx" ON "career_page_gallery_items"("order");

-- CreateIndex
CREATE INDEX "career_page_gallery_items_deleted_at_idx" ON "career_page_gallery_items"("deleted_at");

-- AddForeignKey
ALTER TABLE "career_pages" ADD CONSTRAINT "career_pages_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_page_perks" ADD CONSTRAINT "career_page_perks_career_page_id_fkey" FOREIGN KEY ("career_page_id") REFERENCES "career_pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_page_testimonials" ADD CONSTRAINT "career_page_testimonials_career_page_id_fkey" FOREIGN KEY ("career_page_id") REFERENCES "career_pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_page_gallery_items" ADD CONSTRAINT "career_page_gallery_items_career_page_id_fkey" FOREIGN KEY ("career_page_id") REFERENCES "career_pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
