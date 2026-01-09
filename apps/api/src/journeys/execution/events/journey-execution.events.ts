import { JourneyStepWithNotificationsDto } from "../../dtos/journey-step.dto"

/**
 * Journey Execution Lifecycle Events
 * Events for tracking journey and step execution progress.
 */

/**
 * Emitted when a journey execution is started
 * Used to dispatch trigger notifications
 */
export class JourneyExecutionStartedEvent {
  static readonly eventName = "journey.execution.started" as const

  constructor(
    public readonly executionId: string,
    public readonly journeyId: string,
    public readonly applicationId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted to trigger execution of a specific step.
 * Used for both first step and subsequent steps.
 */
export class ExecuteStepEvent {
  static readonly eventName = "journey.execution.execute_step" as const

  constructor(
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly steps: JourneyStepWithNotificationsDto[],
    public readonly context: Record<string, unknown>,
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
 * Emitted to trigger execution of an approved step.
 * Unlike ExecuteStepEvent which creates a new step execution,
 * this is for step executions that already exist in WAITING state
 * (created when a step requires manual approval before execution).
 */
export class ExecuteApprovedStepEvent {
  static readonly eventName = "journey.execution.execute_approved_step" as const

  constructor(
    public readonly stepExecutionId: string,
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when a step completes but requires human review before proceeding.
 * Used to notify reviewers that a decision is needed (e.g., CV analysis complete).
 */
export class JourneyStepReadyForReviewEvent {
  static readonly eventName = "journey.step.ready_for_review" as const

  constructor(
    public readonly stepExecutionId: string,
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly journeyId: string,
    public readonly output: Record<string, unknown>,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when an async step receives its callback (e.g., candidate books interview).
 * Triggers the step to process the callback and potentially complete or enter human review.
 */
export class JourneyStepCallbackReceivedEvent {
  static readonly eventName = "journey.step.callback_received" as const

  constructor(
    public readonly callbackId: string,
    public readonly callbackType: string,
    public readonly payload: Record<string, unknown>,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Emitted when an async step enters WAITING state (awaiting external callback).
 * Used to trigger ON_WAITING notifications like booking link emails.
 *
 * This event fires BEFORE the callback is received (e.g., when interview is created
 * and booking link needs to be sent to candidate).
 */
export class JourneyStepEnteredWaitingEvent {
  static readonly eventName = "journey.step.entered_waiting" as const

  constructor(
    public readonly stepExecutionId: string,
    public readonly executionId: string,
    public readonly stepId: string,
    public readonly journeyId: string,
    public readonly callbackId: string,
    public readonly output: Record<string, unknown>,
    public readonly timestamp: Date = new Date()
  ) {}
}

/**
 * Event name constants for type-safe event registration
 */
export const JourneyExecutionEventNames = {
  // Execution events
  EXECUTION_STARTED: JourneyExecutionStartedEvent.eventName,
  EXECUTE_STEP: ExecuteStepEvent.eventName,
  EXECUTE_APPROVED_STEP: ExecuteApprovedStepEvent.eventName,
  // Step lifecycle events
  STEP_COMPLETED: JourneyStepCompletedEvent.eventName,
  STEP_FAILED: JourneyStepFailedEvent.eventName,
  STEP_RETRYING: JourneyStepRetryingEvent.eventName,
  STEP_TIMED_OUT: JourneyStepTimedOutEvent.eventName,
  STEP_READY_FOR_REVIEW: JourneyStepReadyForReviewEvent.eventName,
  STEP_CALLBACK_RECEIVED: JourneyStepCallbackReceivedEvent.eventName,
  STEP_ENTERED_WAITING: JourneyStepEnteredWaitingEvent.eventName,
} as const
