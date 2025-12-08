import { uuidv7 } from "uuidv7"

/**
 * Generate a new UUID v7 identifier.
 *
 * UUID v7 is time-sortable and uses Unix timestamp prefix for better
 * database indexing performance compared to random UUIDs (v4) or CUIDs.
 *
 * Format: xxxxxxxx-xxxx-7xxx-yxxx-xxxxxxxxxxxx
 * - First 48 bits: Unix timestamp in milliseconds
 * - Next 4 bits: Version (7)
 * - Next 12 bits: Random
 * - Next 2 bits: Variant (10)
 * - Last 62 bits: Random
 *
 * @returns A new UUID v7 string (e.g., "018f3c8a-1234-7000-8000-abcdef123456")
 */
export function generateId(): string {
  return uuidv7()
}
