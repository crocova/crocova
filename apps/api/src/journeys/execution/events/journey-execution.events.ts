/**
 * Journey Execution Lifecycle Events
 * Internal events for tracking and auditing journey execution progress.
 * These events are emitted during execution and can be listened to
 * for notifications, analytics, or other side effects.
 */

/**
 * Emitted when a journey execution starts
 */
export class JourneyExecutionStartedEvent {
  static readonly eventName = "journey.execution.started" as const

  constructor(
    public readonly executionId: string,
    public readonly journeyId: string,
    public readonly applicationId: string,
    public readonly organizationId: string,
    public readonly triggeredBy?: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a journey execution completes successfully
 */
export class JourneyExecutionCompletedEvent {
  static readonly eventName = "journey.execution.completed" as const

  constructor(
    public readonly executionId: string,
    public readonly journeyId: string,
    public readonly applicationId: string,
    public readonly organizationId: string,
    public readonly finalContext: Record<string, unknown>,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a journey execution fails
 */
export class JourneyExecutionFailedEvent {
  static readonly eventName = "journey.execution.failed" as const

  constructor(
    public readonly executionId: string,
    public readonly journeyId: string,
    public readonly applicationId: string,
    public readonly organizationId: string,
    public readonly error: string,
    public readonly errorCode: string,
    public readonly failedStepId?: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a journey execution is paused
 */
export class JourneyExecutionPausedEvent {
  static readonly eventName = "journey.execution.paused" as const

  constructor(
    public readonly executionId: string,
    public readonly journeyId: string,
    public readonly pausedBy?: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a journey execution is resumed
 */
export class JourneyExecutionResumedEvent {
  static readonly eventName = "journey.execution.resumed" as const

  constructor(
    public readonly executionId: string,
    public readonly journeyId: string,
    public readonly resumedBy?: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a journey execution is cancelled
 */
export class JourneyExecutionCancelledEvent {
  static readonly eventName = "journey.execution.cancelled" as const

  constructor(
    public readonly executionId: string,
    public readonly journeyId: string,
    public readonly reason?: string,
    public readonly cancelledBy?: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Step Lifecycle Events
 */

/**
 * Emitted when a step execution starts
 */
export class JourneyStepStartedEvent {
  static readonly eventName = "journey.step.started" as const

  constructor(
    public readonly stepExecutionId: string,
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly stepType: string,
    public readonly stepName: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a step execution completes successfully
 */
export class JourneyStepCompletedEvent {
  static readonly eventName = "journey.step.completed" as const

  constructor(
    public readonly stepExecutionId: string,
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly output: Record<string, unknown>,
    public readonly durationMs: number,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a step execution fails
 */
export class JourneyStepFailedEvent {
  static readonly eventName = "journey.step.failed" as const

  constructor(
    public readonly stepExecutionId: string,
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly error: string,
    public readonly errorCode: string,
    public readonly willRetry: boolean,
    public readonly retryCount: number,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a step is being retried
 */
export class JourneyStepRetryingEvent {
  static readonly eventName = "journey.step.retrying" as const

  constructor(
    public readonly stepExecutionId: string,
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly retryAttempt: number,
    public readonly maxRetries: number,
    public readonly delayMs: number,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a step times out
 */
export class JourneyStepTimedOutEvent {
  static readonly eventName = "journey.step.timed_out" as const

  constructor(
    public readonly stepExecutionId: string,
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly timeoutSeconds: number,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Event name constants for type-safe event registration
 */
export const JourneyExecutionEventNames = {
  // Execution lifecycle
  EXECUTION_STARTED: JourneyExecutionStartedEvent.eventName,
  EXECUTION_COMPLETED: JourneyExecutionCompletedEvent.eventName,
  EXECUTION_FAILED: JourneyExecutionFailedEvent.eventName,
  EXECUTION_PAUSED: JourneyExecutionPausedEvent.eventName,
  EXECUTION_RESUMED: JourneyExecutionResumedEvent.eventName,
  EXECUTION_CANCELLED: JourneyExecutionCancelledEvent.eventName,
  // Step lifecycle
  STEP_STARTED: JourneyStepStartedEvent.eventName,
  STEP_COMPLETED: JourneyStepCompletedEvent.eventName,
  STEP_FAILED: JourneyStepFailedEvent.eventName,
  STEP_RETRYING: JourneyStepRetryingEvent.eventName,
  STEP_TIMED_OUT: JourneyStepTimedOutEvent.eventName,
} as const
