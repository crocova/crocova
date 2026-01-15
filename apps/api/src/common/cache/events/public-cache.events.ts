/**
 * Public Cache Invalidation Events
 * Domain events that trigger cache invalidation for public endpoints.
 */

export type CareerPageChangeType =
  | "update"
  | "publish"
  | "unpublish"
  | "perk_change"
  | "hero_change"

export type JobPostingChangeType = "create" | "update" | "status_change" | "delete"

/**
 * Emitted when career page content changes (update, publish, unpublish, perks CRUD)
 */
export class CareerPageChangedEvent {
  static readonly eventName = "public.cache.career_page.changed" as const

  constructor(
    public readonly organizationId: string,
    public readonly orgSlug: string,
    public readonly changeType: CareerPageChangeType,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a job posting changes (create, update, status change, delete)
 */
export class JobPostingChangedEvent {
  static readonly eventName = "public.cache.job_posting.changed" as const

  constructor(
    public readonly jobPostingId: string,
    public readonly organizationId: string,
    public readonly orgSlug: string,
    public readonly changeType: JobPostingChangeType,
    public readonly previousStatus?: string,
    public readonly newStatus?: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a question group is updated (affects all referencing job postings)
 */
export class QuestionGroupChangedEvent {
  static readonly eventName = "public.cache.question_group.changed" as const

  constructor(
    public readonly questionGroupId: string,
    public readonly organizationId: string,
    public readonly orgSlug: string,
    public readonly affectedJobPostingIds: string[],
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Event name constants for type-safe event registration
 */
export const PublicCacheEventNames = {
  CAREER_PAGE_CHANGED: CareerPageChangedEvent.eventName,
  JOB_POSTING_CHANGED: JobPostingChangedEvent.eventName,
  QUESTION_GROUP_CHANGED: QuestionGroupChangedEvent.eventName,
} as const
