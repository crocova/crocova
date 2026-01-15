import { Cache, CACHE_MANAGER } from "@nestjs/cache-manager"
import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { CacheKeys } from "../cache-keys"
import {
  CareerPageChangedEvent,
  JobPostingChangedEvent,
  PublicCacheEventNames,
  QuestionGroupChangedEvent,
} from "../events/public-cache.events"

/**
 * Listener for public cache invalidation events
 * Invalidates cached data when underlying entities change
 */
@Injectable()
export class PublicCacheInvalidationListener {
  constructor(
    @Inject(getLoggerToken(PublicCacheInvalidationListener.name))
    private readonly logger: CrocovaLogger,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache
  ) {}

  @OnEvent(PublicCacheEventNames.CAREER_PAGE_CHANGED)
  async handleCareerPageChanged(event: CareerPageChangedEvent): Promise<void> {
    this.logger.log("Invalidating career page cache", {
      orgSlug: event.orgSlug,
      changeType: event.changeType,
    })

    try {
      // Invalidate career page cache
      await this.cacheManager.del(CacheKeys.careerPage(event.orgSlug))

      // Also invalidate jobs list if publish/unpublish (affects visibility)
      if (event.changeType === "publish" || event.changeType === "unpublish") {
        await this.cacheManager.del(CacheKeys.jobsList(event.orgSlug))
      }
    } catch (error) {
      this.logger.error("Failed to invalidate career page cache", {
        error: error instanceof Error ? error.message : String(error),
        orgSlug: event.orgSlug,
      })
    }
  }

  @OnEvent(PublicCacheEventNames.JOB_POSTING_CHANGED)
  async handleJobPostingChanged(event: JobPostingChangedEvent): Promise<void> {
    this.logger.log("Invalidating job posting cache", {
      jobPostingId: event.jobPostingId,
      changeType: event.changeType,
    })

    try {
      // Always invalidate the specific job posting cache
      await this.cacheManager.del(CacheKeys.jobPosting(event.jobPostingId))

      // Invalidate jobs list if status changed to/from PUBLISHED
      const affectsJobsList =
        event.changeType === "create" ||
        event.changeType === "delete" ||
        (event.changeType === "status_change" &&
          (event.previousStatus === "PUBLISHED" || event.newStatus === "PUBLISHED"))

      if (affectsJobsList) {
        await this.cacheManager.del(CacheKeys.jobsList(event.orgSlug))
      }
    } catch (error) {
      this.logger.error("Failed to invalidate job posting cache", {
        error: error instanceof Error ? error.message : String(error),
        jobPostingId: event.jobPostingId,
      })
    }
  }

  @OnEvent(PublicCacheEventNames.QUESTION_GROUP_CHANGED)
  async handleQuestionGroupChanged(event: QuestionGroupChangedEvent): Promise<void> {
    this.logger.log("Invalidating caches for question group change", {
      questionGroupId: event.questionGroupId,
      affectedJobCount: event.affectedJobPostingIds.length,
    })

    try {
      // Invalidate each affected job posting's cache
      await Promise.all(
        event.affectedJobPostingIds.map((jobId) =>
          this.cacheManager.del(CacheKeys.jobPosting(jobId))
        )
      )
    } catch (error) {
      this.logger.error("Failed to invalidate question group related caches", {
        error: error instanceof Error ? error.message : String(error),
        questionGroupId: event.questionGroupId,
      })
    }
  }
}
