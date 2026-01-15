import { CACHE_MANAGER } from "@nestjs/cache-manager"
import { Test, TestingModule } from "@nestjs/testing"

import { getLoggerToken } from "@crocova/logger"

import { CacheKeys } from "../cache-keys"
import { PublicCacheService } from "./public-cache.service"

describe("PublicCacheService", () => {
  let service: PublicCacheService
  let mockCacheManager: {
    get: jest.Mock
    set: jest.Mock
    del: jest.Mock
    reset: jest.Mock
  }
  let mockLogger: { debug: jest.Mock; log: jest.Mock; error: jest.Mock }

  beforeEach(async () => {
    mockCacheManager = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      reset: jest.fn(),
    }

    mockLogger = {
      debug: jest.fn(),
      log: jest.fn(),
      error: jest.fn(),
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublicCacheService,
        { provide: CACHE_MANAGER, useValue: mockCacheManager },
        { provide: getLoggerToken("PublicCacheService"), useValue: mockLogger },
      ],
    }).compile()

    service = module.get<PublicCacheService>(PublicCacheService)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe("getOrSet", () => {
    it("should return cached value on cache hit", async () => {
      const cachedValue = { data: "cached" }
      mockCacheManager.get.mockResolvedValue(cachedValue)

      const factory = jest.fn().mockResolvedValue({ data: "fresh" })
      const result = await service.getOrSet("test-key", 60000, factory)

      expect(result).toEqual(cachedValue)
      expect(factory).not.toHaveBeenCalled()
      expect(mockCacheManager.set).not.toHaveBeenCalled()
      expect(mockLogger.debug).toHaveBeenCalledWith("Cache hit", { key: "test-key" })
    })

    it("should call factory and cache result on cache miss", async () => {
      mockCacheManager.get.mockResolvedValue(undefined)
      const freshValue = { data: "fresh" }
      const factory = jest.fn().mockResolvedValue(freshValue)

      const result = await service.getOrSet("test-key", 60000, factory)

      expect(result).toEqual(freshValue)
      expect(factory).toHaveBeenCalledTimes(1)
      expect(mockCacheManager.set).toHaveBeenCalledWith("test-key", freshValue, 60000)
      expect(mockLogger.debug).toHaveBeenCalledWith("Cache miss", { key: "test-key" })
    })

    it("should not cache null values", async () => {
      mockCacheManager.get.mockResolvedValue(undefined)
      const factory = jest.fn().mockResolvedValue(null)

      const result = await service.getOrSet("test-key", 60000, factory)

      expect(result).toBeNull()
      expect(mockCacheManager.set).not.toHaveBeenCalled()
    })

    it("should treat cached null as miss", async () => {
      mockCacheManager.get.mockResolvedValue(null)
      const freshValue = { data: "fresh" }
      const factory = jest.fn().mockResolvedValue(freshValue)

      const result = await service.getOrSet("test-key", 60000, factory)

      expect(result).toEqual(freshValue)
      expect(factory).toHaveBeenCalledTimes(1)
    })
  })

  describe("getCareerPage", () => {
    it("should use correct cache key and TTL", async () => {
      mockCacheManager.get.mockResolvedValue(undefined)
      const careerPage = { heroHeadline: "Welcome" }
      const factory = jest.fn().mockResolvedValue(careerPage)

      await service.getCareerPage("test-org", factory)

      expect(mockCacheManager.get).toHaveBeenCalledWith(CacheKeys.careerPage("test-org"))
      expect(mockCacheManager.set).toHaveBeenCalledWith(
        CacheKeys.careerPage("test-org"),
        careerPage,
        5 * 60 * 1000 // 5 minutes
      )
    })

    it("should return cached career page without calling factory", async () => {
      const cachedCareerPage = { heroHeadline: "Cached" }
      mockCacheManager.get.mockResolvedValue(cachedCareerPage)
      const factory = jest.fn()

      const result = await service.getCareerPage("test-org", factory)

      expect(result).toEqual(cachedCareerPage)
      expect(factory).not.toHaveBeenCalled()
    })
  })

  describe("getJobsList", () => {
    it("should use correct cache key and TTL", async () => {
      mockCacheManager.get.mockResolvedValue(undefined)
      const jobs = [{ title: "Engineer" }]
      const factory = jest.fn().mockResolvedValue(jobs)

      await service.getJobsList("test-org", factory)

      expect(mockCacheManager.get).toHaveBeenCalledWith(CacheKeys.jobsList("test-org"))
      expect(mockCacheManager.set).toHaveBeenCalledWith(
        CacheKeys.jobsList("test-org"),
        jobs,
        2 * 60 * 1000 // 2 minutes
      )
    })

    it("should return cached jobs list without calling factory", async () => {
      const cachedJobs = [{ title: "Cached Job" }]
      mockCacheManager.get.mockResolvedValue(cachedJobs)
      const factory = jest.fn()

      const result = await service.getJobsList("test-org", factory)

      expect(result).toEqual(cachedJobs)
      expect(factory).not.toHaveBeenCalled()
    })
  })

  describe("getJobPosting", () => {
    it("should use correct cache key and TTL", async () => {
      mockCacheManager.get.mockResolvedValue(undefined)
      const jobPosting = { id: "job-123", title: "Developer" }
      const factory = jest.fn().mockResolvedValue(jobPosting)

      await service.getJobPosting("job-123", factory)

      expect(mockCacheManager.get).toHaveBeenCalledWith(CacheKeys.jobPosting("job-123"))
      expect(mockCacheManager.set).toHaveBeenCalledWith(
        CacheKeys.jobPosting("job-123"),
        jobPosting,
        5 * 60 * 1000 // 5 minutes
      )
    })

    it("should return cached job posting without calling factory", async () => {
      const cachedJob = { id: "job-123", title: "Cached" }
      mockCacheManager.get.mockResolvedValue(cachedJob)
      const factory = jest.fn()

      const result = await service.getJobPosting("job-123", factory)

      expect(result).toEqual(cachedJob)
      expect(factory).not.toHaveBeenCalled()
    })
  })
})
