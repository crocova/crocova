/**
 * Domain Events - External triggers for journeys
 * These events are emitted by other services (e.g., ApplicationsService)
 * and listened to by the Journey system to trigger executions.
 */

/**
 * Emitted when a new application is created
 * Triggers journeys with triggerType: APPLICATION_RECEIVED
 */
export class ApplicationCreatedEvent {
  static readonly eventName = "application.created" as const

  constructor(
    public readonly applicationId: string,
    public readonly applicantId: string,
    public readonly jobPostingId: string,
    public readonly organizationId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when an application's status changes
 * Triggers journeys with triggerType: APPLICATION_STATUS_CHANGED
 */
export class ApplicationStatusChangedEvent {
  static readonly eventName = "application.status_changed" as const

  constructor(
    public readonly applicationId: string,
    public readonly organizationId: string,
    public readonly jobPostingId: string,
    public readonly previousStatus: string,
    public readonly newStatus: string,
    public readonly changedBy?: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Union type of all domain events that can trigger journeys
 */
export type DomainEvent = ApplicationCreatedEvent | ApplicationStatusChangedEvent

/**
 * Event name constants for type-safe event registration
 */
export const DomainEventNames = {
  APPLICATION_CREATED: ApplicationCreatedEvent.eventName,
  APPLICATION_STATUS_CHANGED: ApplicationStatusChangedEvent.eventName,
} as const
