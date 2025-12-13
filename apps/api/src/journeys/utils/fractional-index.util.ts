import { generateKeyBetween } from "fractional-indexing"

/**
 * Fractional indexing utilities for journey step ordering.
 *
 * Uses lexicographic ordering to enable O(1) insertions at any position
 * without reindexing existing steps.
 *
 * Format examples: "a0", "a1", "aV", "b0"
 * Comparison: "a0" < "a1" < "aV" < "b0"
 */

/**
 * Generate multiple sequential indices starting from the last index
 * Useful for bulk step creation
 * @param count - Number of indices to generate
 * @param lastIndex - The current last index, or null if list is empty
 * @returns Array of sequential fractional indices
 */
export function generateSequentialIndices(
  count: number,
  lastIndex: string | null = null
): string[] {
  const indices: string[] = []
  let current = lastIndex

  for (let i = 0; i < count; i++) {
    const next = generateKeyBetween(current, null)
    indices.push(next)
    current = next
  }

  return indices
}
