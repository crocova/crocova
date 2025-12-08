-- Remove existing duplicates (keep the oldest record based on created_at)
-- This handles duplicates before adding the unique constraint
DELETE FROM job_posting_locations
WHERE id IN (
    SELECT id FROM (
        SELECT id,
               ROW_NUMBER() OVER (
                   PARTITION BY job_posting_id, country_id, COALESCE(city_id, -1)
                   ORDER BY created_at ASC
               ) as rn
        FROM job_posting_locations
        WHERE deleted_at IS NULL
    ) ranked
    WHERE rn > 1
);

-- Create unique index for locations WITH city (city_id IS NOT NULL)
-- This ensures no duplicate (job_posting_id, country_id, city_id) combinations for active records
CREATE UNIQUE INDEX "unique_job_location_with_city"
ON "job_posting_locations"("job_posting_id", "country_id", "city_id")
WHERE "city_id" IS NOT NULL AND "deleted_at" IS NULL;

-- Create unique index for country-only locations (city_id IS NULL)
-- This ensures no duplicate (job_posting_id, country_id) for country-only locations
CREATE UNIQUE INDEX "unique_job_location_country_only"
ON "job_posting_locations"("job_posting_id", "country_id")
WHERE "city_id" IS NULL AND "deleted_at" IS NULL;
