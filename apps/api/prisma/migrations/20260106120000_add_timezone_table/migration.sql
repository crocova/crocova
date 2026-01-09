-- CreateTable: timezones
CREATE TABLE "timezones" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "utc_offset" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "timezones_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: unique on code
CREATE UNIQUE INDEX "timezones_code_key" ON "timezones"("code");

-- CreateIndex: index on region for grouping
CREATE INDEX "timezones_region_idx" ON "timezones"("region");

-- Seed core timezones (UTC is required for migration)
-- Full seeding will be done via the seed script
INSERT INTO "timezones" ("id", "code", "label", "utc_offset", "region", "created_at")
VALUES
    ('0193e2d0-0001-7000-0000-000000000001', 'UTC', 'UTC', '+00:00', 'UTC', NOW()),
    ('0193e2d0-0001-7000-0000-000000000002', 'America/New_York', 'New York', '-05:00', 'America', NOW()),
    ('0193e2d0-0001-7000-0000-000000000003', 'America/Los_Angeles', 'Los Angeles', '-08:00', 'America', NOW()),
    ('0193e2d0-0001-7000-0000-000000000004', 'America/Chicago', 'Chicago', '-06:00', 'America', NOW()),
    ('0193e2d0-0001-7000-0000-000000000005', 'America/Denver', 'Denver', '-07:00', 'America', NOW()),
    ('0193e2d0-0001-7000-0000-000000000006', 'Europe/London', 'London', '+00:00', 'Europe', NOW()),
    ('0193e2d0-0001-7000-0000-000000000007', 'Europe/Paris', 'Paris', '+01:00', 'Europe', NOW()),
    ('0193e2d0-0001-7000-0000-000000000008', 'Europe/Berlin', 'Berlin', '+01:00', 'Europe', NOW()),
    ('0193e2d0-0001-7000-0000-000000000009', 'Asia/Tokyo', 'Tokyo', '+09:00', 'Asia', NOW()),
    ('0193e2d0-0001-7000-0000-000000000010', 'Asia/Shanghai', 'Shanghai', '+08:00', 'Asia', NOW()),
    ('0193e2d0-0001-7000-0000-000000000011', 'Asia/Singapore', 'Singapore', '+08:00', 'Asia', NOW()),
    ('0193e2d0-0001-7000-0000-000000000012', 'Asia/Dubai', 'Dubai', '+04:00', 'Asia', NOW()),
    ('0193e2d0-0001-7000-0000-000000000013', 'Australia/Sydney', 'Sydney', '+11:00', 'Australia', NOW()),
    ('0193e2d0-0001-7000-0000-000000000014', 'Australia/Melbourne', 'Melbourne', '+11:00', 'Australia', NOW()),
    ('0193e2d0-0001-7000-0000-000000000015', 'Pacific/Auckland', 'Auckland', '+13:00', 'Pacific', NOW()),
    ('0193e2d0-0001-7000-0000-000000000016', 'America/Sao_Paulo', 'Sao Paulo', '-03:00', 'America', NOW()),
    ('0193e2d0-0001-7000-0000-000000000017', 'America/Mexico_City', 'Mexico City', '-06:00', 'America', NOW()),
    ('0193e2d0-0001-7000-0000-000000000018', 'America/Toronto', 'Toronto', '-05:00', 'America', NOW()),
    ('0193e2d0-0001-7000-0000-000000000019', 'Europe/Madrid', 'Madrid', '+01:00', 'Europe', NOW()),
    ('0193e2d0-0001-7000-0000-000000000020', 'Europe/Rome', 'Rome', '+01:00', 'Europe', NOW()),
    ('0193e2d0-0001-7000-0000-000000000021', 'Asia/Seoul', 'Seoul', '+09:00', 'Asia', NOW()),
    ('0193e2d0-0001-7000-0000-000000000022', 'Asia/Hong_Kong', 'Hong Kong', '+08:00', 'Asia', NOW()),
    ('0193e2d0-0001-7000-0000-000000000023', 'Asia/Mumbai', 'Mumbai', '+05:30', 'Asia', NOW()),
    ('0193e2d0-0001-7000-0000-000000000024', 'Asia/Kolkata', 'Kolkata', '+05:30', 'Asia', NOW()),
    ('0193e2d0-0001-7000-0000-000000000025', 'America/Phoenix', 'Phoenix', '-07:00', 'America', NOW());

-- Get UTC timezone ID
DO $$
DECLARE
    utc_tz_id TEXT;
BEGIN
    SELECT id INTO utc_tz_id FROM timezones WHERE code = 'UTC';

    -- Add timezone_id column to users (nullable first)
    ALTER TABLE "users" ADD COLUMN "timezone_id" TEXT;

    -- Update all existing users to use UTC timezone
    UPDATE "users" SET "timezone_id" = utc_tz_id WHERE "timezone_id" IS NULL;

    -- Make timezone_id NOT NULL
    ALTER TABLE "users" ALTER COLUMN "timezone_id" SET NOT NULL;

    -- Add foreign key constraint
    ALTER TABLE "users" ADD CONSTRAINT "users_timezone_id_fkey"
        FOREIGN KEY ("timezone_id") REFERENCES "timezones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

    -- Drop old timezone column if it exists
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'timezone') THEN
        ALTER TABLE "users" DROP COLUMN "timezone";
    END IF;

    -- Add timezone_id column to organization_invitations (nullable first)
    ALTER TABLE "organization_invitations" ADD COLUMN "timezone_id" TEXT;

    -- Update all existing invitations to use UTC timezone
    UPDATE "organization_invitations" SET "timezone_id" = utc_tz_id WHERE "timezone_id" IS NULL;

    -- Make timezone_id NOT NULL
    ALTER TABLE "organization_invitations" ALTER COLUMN "timezone_id" SET NOT NULL;

    -- Add foreign key constraint
    ALTER TABLE "organization_invitations" ADD CONSTRAINT "organization_invitations_timezone_id_fkey"
        FOREIGN KEY ("timezone_id") REFERENCES "timezones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
END $$;
