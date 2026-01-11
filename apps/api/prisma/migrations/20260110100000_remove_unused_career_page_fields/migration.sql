-- Remove unused career page fields and tables

-- Drop foreign key constraints first
ALTER TABLE "career_page_testimonials" DROP CONSTRAINT IF EXISTS "career_page_testimonials_career_page_id_fkey";
ALTER TABLE "career_page_gallery_items" DROP CONSTRAINT IF EXISTS "career_page_gallery_items_career_page_id_fkey";

-- Drop unused tables
DROP TABLE IF EXISTS "career_page_testimonials";
DROP TABLE IF EXISTS "career_page_gallery_items";

-- Drop unused columns from career_pages
ALTER TABLE "career_pages" DROP COLUMN IF EXISTS "template";
ALTER TABLE "career_pages" DROP COLUMN IF EXISTS "hero_cta_text";
ALTER TABLE "career_pages" DROP COLUMN IF EXISTS "hero_cta_url";
ALTER TABLE "career_pages" DROP COLUMN IF EXISTS "jobs_group_by";

-- Drop unused enum types
DROP TYPE IF EXISTS "CareerPageTemplate";
DROP TYPE IF EXISTS "GalleryItemType";
