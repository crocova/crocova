import { CACHE_MANAGER } from "@nestjs/cache-manager"
import { Test, TestingModule } from "@nestjs/testing"

import { getLoggerToken } from "@crocova/logger"

import { CacheKeys } from "../cache-keys"
import {
  CareerPageChangedEvent,
  JobPostingChangedEvent,
  QuestionGroupChangedEvent,
} from "../events/public-cache.events"
import { PublicCacheInvalidationListener } from "./public-cache-invalidation.listener"

describe("PublicCacheInvalidationListener", () => {
  let listener: PublicCacheInvalidationListener
  let mockCacheManager: { del: jest.Mock }
  let mockLogger: { log: jest.Mock; error: jest.Mock }

  beforeEach(async () => {
    mockCacheManager = {
      del: jest.fn().mockResolvedValue(undefined),
    }

    mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublicCacheInvalidationListener,
        { provide: CACHE_MANAGER, useValue: mockCacheManager },
        {
          provide: getLoggerToken("PublicCacheInvalidationListener"),
          useValue: mockLogger,
        },
      ],
    }).compile()

    listener = module.get<PublicCacheInvalidationListener>(PublicCacheInvalidationListener)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe("handleCareerPageChanged", () => {
    it("should invalidate career page cache on update", async () => {
      const event = new CareerPageChangedEvent("org-id", "test-org", "update")

      await listener.handleCareerPageChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.careerPage("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(1)
    })

    it("should invalidate both career page and jobs list on publish", async () => {
      const event = new CareerPageChangedEvent("org-id", "test-org", "publish")

      await listener.handleCareerPageChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.careerPage("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobsList("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(2)
    })

    it("should invalidate both career page and jobs list on unpublish", async () => {
      const event = new CareerPageChangedEvent("org-id", "test-org", "unpublish")

      await listener.handleCareerPageChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.careerPage("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobsList("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(2)
    })

    it("should only invalidate career page on perk_change", async () => {
      const event = new CareerPageChangedEvent("org-id", "test-org", "perk_change")

      await listener.handleCareerPageChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.careerPage("test-org"))
      expect(mockCacheManager.del).not.toHaveBeenCalledWith(CacheKeys.jobsList("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(1)
    })

    it("should only invalidate career page on hero_change", async () => {
      const event = new CareerPageChangedEvent("org-id", "test-org", "hero_change")

      await listener.handleCareerPageChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.careerPage("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(1)
    })

    it("should log error but not throw on cache failure", async () => {
      mockCacheManager.del.mockRejectedValue(new Error("Cache connection failed"))
      const event = new CareerPageChangedEvent("org-id", "test-org", "update")

      await expect(listener.handleCareerPageChanged(event)).resolves.not.toThrow()

      expect(mockLogger.error).toHaveBeenCalledWith(
        "Failed to invalidate career page cache",
        expect.objectContaining({ orgSlug: "test-org" })
      )
    })

    it("should log invalidation action", async () => {
      const event = new CareerPageChangedEvent("org-id", "test-org", "update")

      await listener.handleCareerPageChanged(event)

      expect(mockLogger.log).toHaveBeenCalledWith("Invalidating career page cache", {
        orgSlug: "test-org",
        changeType: "update",
      })
    })
  })

  describe("handleJobPostingChanged", () => {
    it("should invalidate job posting cache on update", async () => {
      const event = new JobPostingChangedEvent("job-123", "org-id", "test-org", "update")

      await listener.handleJobPostingChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobPosting("job-123"))
      expect(mockCacheManager.del).not.toHaveBeenCalledWith(CacheKeys.jobsList("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(1)
    })

    it("should invalidate job posting and jobs list on create", async () => {
      const event = new JobPostingChangedEvent("job-123", "org-id", "test-org", "create")

      await listener.handleJobPostingChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobPosting("job-123"))
      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobsList("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(2)
    })

    it("should invalidate job posting and jobs list on delete", async () => {
      const event = new JobPostingChangedEvent("job-123", "org-id", "test-org", "delete")

      await listener.handleJobPostingChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobPosting("job-123"))
      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobsList("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(2)
    })

    it("should invalidate jobs list when status changes to PUBLISHED", async () => {
      const event = new JobPostingChangedEvent(
        "job-123",
        "org-id",
        "test-org",
        "status_change",
        "DRAFT",
        "PUBLISHED"
      )

      await listener.handleJobPostingChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobPosting("job-123"))
      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobsList("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(2)
    })

    it("should invalidate jobs list when status changes from PUBLISHED", async () => {
      const event = new JobPostingChangedEvent(
        "job-123",
        "org-id",
        "test-org",
        "status_change",
        "PUBLISHED",
        "CLOSED"
      )

      await listener.handleJobPostingChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobPosting("job-123"))
      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobsList("test-org"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(2)
    })

    it("should NOT invalidate jobs list on DRAFT to CLOSED transition", async () => {
      const event = new JobPostingChangedEvent(
        "job-123",
        "org-id",
        "test-org",
        "status_change",
        "DRAFT",
        "CLOSED"
      )

      await listener.handleJobPostingChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobPosting("job-123"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(1)
    })

    it("should log error but not throw on cache failure", async () => {
      mockCacheManager.del.mockRejectedValue(new Error("Cache connection failed"))
      const event = new JobPostingChangedEvent("job-123", "org-id", "test-org", "update")

      await expect(listener.handleJobPostingChanged(event)).resolves.not.toThrow()

      expect(mockLogger.error).toHaveBeenCalledWith(
        "Failed to invalidate job posting cache",
        expect.objectContaining({ jobPostingId: "job-123" })
      )
    })
  })

  describe("handleQuestionGroupChanged", () => {
    it("should invalidate all affected job postings", async () => {
      const event = new QuestionGroupChangedEvent("group-id", "org-id", "test-org", [
        "job-1",
        "job-2",
        "job-3",
      ])

      await listener.handleQuestionGroupChanged(event)

      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobPosting("job-1"))
      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobPosting("job-2"))
      expect(mockCacheManager.del).toHaveBeenCalledWith(CacheKeys.jobPosting("job-3"))
      expect(mockCacheManager.del).toHaveBeenCalledTimes(3)
    })

    it("should handle empty affected jobs list without errors", async () => {
      const event = new QuestionGroupChangedEvent("group-id", "org-id", "test-org", [])

      await listener.handleQuestionGroupChanged(event)

      expect(mockCacheManager.del).not.toHaveBeenCalled()
    })

    it("should log error but not throw on cache failure", async () => {
      mockCacheManager.del.mockRejectedValue(new Error("Cache failed"))
      const event = new QuestionGroupChangedEvent("group-id", "org-id", "test-org", ["job-1"])

      await expect(listener.handleQuestionGroupChanged(event)).resolves.not.toThrow()

      expect(mockLogger.error).toHaveBeenCalled()
    })

    it("should log invalidation with affected job count", async () => {
      const event = new QuestionGroupChangedEvent("group-id", "org-id", "test-org", [
        "job-1",
        "job-2",
      ])

      await listener.handleQuestionGroupChanged(event)

      expect(mockLogger.log).toHaveBeenCalledWith("Invalidating caches for question group change", {
        questionGroupId: "group-id",
        affectedJobCount: 2,
      })
    })
  })
})
