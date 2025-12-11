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
 * Generate the first index for an empty list
 * @returns First fractional index (e.g., "a0")
 */
export function generateFirstIndex(): string {
  return generateKeyBetween(null, null)
}

/**
 * Generate an index for the last position
 * @param lastIndex - The current last index, or null if list is empty
 * @returns New index that sorts after lastIndex
 */
export function generateLastIndex(lastIndex: string | null): string {
  return generateKeyBetween(lastIndex, null)
}

/**
 * Generate an index between two existing indices
 * @param before - Index to sort after, or null for first position
 * @param after - Index to sort before, or null for last position
 * @returns New index that sorts between before and after
 */
export function generateIndexBetween(before: string | null, after: string | null): string {
  return generateKeyBetween(before, after)
}

/**
 * Generate an index after a given index (append)
 * @param index - The index to sort after
 * @returns New index that sorts after the given index
 */
export function generateIndexAfter(index: string): string {
  return generateKeyBetween(index, null)
}

/**
 * Generate an index before a given index (prepend)
 * @param index - The index to sort before
 * @returns New index that sorts before the given index
 */
export function generateIndexBefore(index: string): string {
  return generateKeyBetween(null, index)
}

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
