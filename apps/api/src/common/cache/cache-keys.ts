/**
 * Cache key generation utilities for public endpoints
 * Provides a consistent, type-safe cache key structure
 */
export const CacheKeys = {
  // Public endpoints
  careerPage: (orgSlug: string) => `public:career-page:${orgSlug}`,
  jobsList: (orgSlug: string) => `public:jobs-list:${orgSlug}`,
  jobPosting: (jobPostingId: string) => `public:job-posting:${jobPostingId}`,
} as const
