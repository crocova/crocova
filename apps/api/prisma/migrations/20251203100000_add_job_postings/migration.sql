-- CreateEnum
CREATE TYPE "JobPostingStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED');

-- CreateEnum
CREATE TYPE "PreviewLayout" AS ENUM ('CLASSIC', 'MODERN');

-- CreateEnum
CREATE TYPE "JobPostingEventAction" AS ENUM ('CREATED', 'UPDATED', 'STATUS_CHANGED', 'PUBLISHED', 'CLOSED', 'DELETED', 'LOCATION_ADDED', 'LOCATION_REMOVED');

-- CreateTable
CREATE TABLE "departments" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_postings" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "department_id" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "internal_notes" TEXT,
    "status" "JobPostingStatus" NOT NULL DEFAULT 'DRAFT',
    "fixed_fields" JSONB NOT NULL DEFAULT '{}',
    "fixed_fields_order" JSONB NOT NULL DEFAULT '[]',
    "custom_fields" JSONB NOT NULL DEFAULT '[]',
    "preview_layout" "PreviewLayout" NOT NULL DEFAULT 'CLASSIC',
    "fast_track" BOOLEAN NOT NULL DEFAULT false,
    "created_by_id" TEXT NOT NULL,
    "updated_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "job_postings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_posting_locations" (
    "id" TEXT NOT NULL,
    "job_posting_id" TEXT NOT NULL,
    "city_id" INTEGER,
    "country_id" INTEGER NOT NULL,
    "is_remote" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "job_posting_locations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "job_posting_events" (
    "id" TEXT NOT NULL,
    "action" "JobPostingEventAction" NOT NULL,
    "job_posting_id" TEXT NOT NULL,
    "user_id" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_posting_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "departments_organization_id_idx" ON "departments"("organization_id");

-- CreateIndex
CREATE INDEX "departments_deleted_at_idx" ON "departments"("deleted_at");

-- CreateIndex
CREATE UNIQUE INDEX "departments_organization_id_name_key" ON "departments"("organization_id", "name");

-- CreateIndex
CREATE INDEX "job_postings_organization_id_idx" ON "job_postings"("organization_id");

-- CreateIndex
CREATE INDEX "job_postings_department_id_idx" ON "job_postings"("department_id");

-- CreateIndex
CREATE INDEX "job_postings_status_idx" ON "job_postings"("status");

-- CreateIndex
CREATE INDEX "job_postings_deleted_at_idx" ON "job_postings"("deleted_at");

-- CreateIndex
CREATE INDEX "job_postings_organization_id_status_idx" ON "job_postings"("organization_id", "status");

-- CreateIndex
CREATE INDEX "job_posting_locations_job_posting_id_idx" ON "job_posting_locations"("job_posting_id");

-- CreateIndex
CREATE INDEX "job_posting_locations_city_id_idx" ON "job_posting_locations"("city_id");

-- CreateIndex
CREATE INDEX "job_posting_locations_country_id_idx" ON "job_posting_locations"("country_id");

-- CreateIndex
CREATE INDEX "job_posting_events_job_posting_id_idx" ON "job_posting_events"("job_posting_id");

-- CreateIndex
CREATE INDEX "job_posting_events_user_id_idx" ON "job_posting_events"("user_id");

-- CreateIndex
CREATE INDEX "job_posting_events_action_idx" ON "job_posting_events"("action");

-- CreateIndex
CREATE INDEX "job_posting_events_created_at_idx" ON "job_posting_events"("created_at");

-- AddForeignKey
ALTER TABLE "departments" ADD CONSTRAINT "departments_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_postings" ADD CONSTRAINT "job_postings_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_postings" ADD CONSTRAINT "job_postings_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_postings" ADD CONSTRAINT "job_postings_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_postings" ADD CONSTRAINT "job_postings_updated_by_id_fkey" FOREIGN KEY ("updated_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_posting_locations" ADD CONSTRAINT "job_posting_locations_job_posting_id_fkey" FOREIGN KEY ("job_posting_id") REFERENCES "job_postings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_posting_locations" ADD CONSTRAINT "job_posting_locations_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_posting_locations" ADD CONSTRAINT "job_posting_locations_country_id_fkey" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_posting_events" ADD CONSTRAINT "job_posting_events_job_posting_id_fkey" FOREIGN KEY ("job_posting_id") REFERENCES "job_postings"("id") ON DELETE CASCADE ON UPDATE CASCADE;
