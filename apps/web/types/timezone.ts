/**
 * Timezone DTO - represents a timezone from the database
 */
export interface TimezoneDto {
  id: string
  code: string // IANA code: "America/New_York"
  label: string // Human-readable: "New York"
  utcOffset: string // UTC offset: "-05:00"
  region: string // Region for grouping: "America"
}

/**
 * Timezone grouped by region for UI display
 */
export interface TimezoneGroupDto {
  region: string
  timezones: TimezoneDto[]
}
