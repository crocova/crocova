import { Cache, CACHE_MANAGER } from "@nestjs/cache-manager"
import { Inject, Injectable } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { CacheKeys } from "../cache-keys"

// TTL values in milliseconds
const TTL = {
  CAREER_PAGE: 5 * 60 * 1000, // 5 minutes
  JOBS_LIST: 2 * 60 * 1000, // 2 minutes
  JOB_POSTING: 5 * 60 * 1000, // 5 minutes
} as const

@Injectable()
export class PublicCacheService {
  constructor(
    @Inject(getLoggerToken(PublicCacheService.name))
    private readonly logger: CrocovaLogger,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache
  ) {}

  async getOrSet<T>(key: string, ttl: number, factory: () => Promise<T>): Promise<T> {
    // Try cache first
    const cached = await this.cacheManager.get<T>(key)
    if (cached !== undefined && cached !== null) {
      this.logger.debug("Cache hit", { key })
      return cached
    }

    // Cache miss - execute factory
    this.logger.debug("Cache miss", { key })
    const value = await factory()

    // Only cache non-null values
    if (value !== null) {
      await this.cacheManager.set(key, value, ttl)
    }

    return value
  }

  // Convenience methods for each endpoint
  async getCareerPage<T>(orgSlug: string, factory: () => Promise<T>): Promise<T> {
    return this.getOrSet(CacheKeys.careerPage(orgSlug), TTL.CAREER_PAGE, factory)
  }

  async getJobsList<T>(orgSlug: string, factory: () => Promise<T>): Promise<T> {
    return this.getOrSet(CacheKeys.jobsList(orgSlug), TTL.JOBS_LIST, factory)
  }

  async getJobPosting<T>(jobPostingId: string, factory: () => Promise<T>): Promise<T> {
    return this.getOrSet(CacheKeys.jobPosting(jobPostingId), TTL.JOB_POSTING, factory)
  }
}
