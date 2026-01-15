import { Cache, CACHE_MANAGER } from "@nestjs/cache-manager"
import { INestApplication } from "@nestjs/common"

let testCacheManager: Cache | null = null

/**
 * Get the cache manager from the test application
 * Must be called after createTestApp()
 */
export function getTestCacheManager(app: INestApplication): Cache {
  if (!testCacheManager) {
    testCacheManager = app.get(CACHE_MANAGER)
  }
  return testCacheManager
}

/**
 * Clear all entries from the cache
 * Call in beforeEach() for cache-sensitive tests
 */
export async function clearTestCache(app: INestApplication): Promise<void> {
  const cache = getTestCacheManager(app)
  await cache.clear()
}

/**
 * Get a specific cache entry for test verification
 */
export async function getCacheEntry<T>(app: INestApplication, key: string): Promise<T | undefined> {
  const cache = getTestCacheManager(app)
  return cache.get<T>(key)
}

/**
 * Set a cache entry directly for test setup
 */
export async function setCacheEntry<T>(
  app: INestApplication,
  key: string,
  value: T,
  ttl?: number
): Promise<void> {
  const cache = getTestCacheManager(app)
  await cache.set(key, value, ttl)
}

/**
 * Delete a specific cache entry
 */
export async function deleteCacheEntry(app: INestApplication, key: string): Promise<void> {
  const cache = getTestCacheManager(app)
  await cache.del(key)
}

/**
 * Reset the cache manager reference (call in afterAll)
 */
export function resetTestCacheManager(): void {
  testCacheManager = null
}
