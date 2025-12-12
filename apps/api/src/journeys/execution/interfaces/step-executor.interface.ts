import { JourneyStepType } from "@prisma/client"

/**
 * Error codes for step execution failures
 * Categorized by retryability
 */
export enum StepErrorCode {
  // Retryable errors
  TIMEOUT = "TIMEOUT",
  EXTERNAL_SERVICE_ERROR = "EXTERNAL_SERVICE_ERROR",
  RATE_LIMITED = "RATE_LIMITED",
  NETWORK_ERROR = "NETWORK_ERROR",

  // Non-retryable errors
  VALIDATION_ERROR = "VALIDATION_ERROR",
  CONFIGURATION_ERROR = "CONFIGURATION_ERROR",
  PERMISSION_DENIED = "PERMISSION_DENIED",
  RESOURCE_NOT_FOUND = "RESOURCE_NOT_FOUND",
  BUSINESS_RULE_VIOLATION = "BUSINESS_RULE_VIOLATION",
  CANCELLED = "CANCELLED",

  // System errors
  INTERNAL_ERROR = "INTERNAL_ERROR",
  UNKNOWN_ERROR = "UNKNOWN_ERROR",
}

/**
 * Categorized step errors for proper handling
 */
export interface StepError {
  code: StepErrorCode
  message: string
  details?: Record<string, unknown>
  retryable: boolean
  originalError?: Error
}

/**
 * Result of a step execution
 */
export interface StepExecutionResult {
  success: boolean
  output: Record<string, unknown>
  error?: StepError
  /** For async steps: execution continues in background */
  isAsync?: boolean
  /** For async steps: callback identifier */
  callbackId?: string
}

/**
 * Context provided to step executors
 */
export interface StepExecutionContext {
  /** Unique step execution ID */
  stepExecutionId: string
  /** Journey execution ID */
  executionId: string
  /** Step definition */
  step: {
    id: string
    type: JourneyStepType
    name: string
    config: Record<string, unknown>
    timeoutSeconds: number | null
    maxRetries: number
    retryDelayMs: number
  }
  /** Input data from previous steps / trigger */
  input: Record<string, unknown>
  /** Accumulated context from journey execution */
  journeyContext: Record<string, unknown>
  /** Application being processed */
  application: {
    id: string
    applicantId: string
    jobPostingId: string
    organizationId: string
    status: string
    resumeUrl?: string
    formResponses: Record<string, unknown>
  }
  /** Current retry attempt (0-indexed) */
  retryAttempt: number
  /** AbortSignal for timeout/cancellation - executors should check this */
  abortSignal?: AbortSignal
}

/**
 * Config validation result
 */
export interface ConfigValidationResult {
  valid: boolean
  errors?: string[]
}

/**
 * Step Executor interface - all executors must implement this
 * Follows Strategy pattern for extensibility (Open/Closed Principle)
 */
export interface IStepExecutor {
  /**
   * Execute the step logic
   * MUST handle errors internally and return StepExecutionResult
   * MUST NOT throw exceptions
   */
  execute(context: StepExecutionContext): Promise<StepExecutionResult>

  /**
   * Validate step configuration at journey design time
   * Called when adding/updating a step
   */
  validateConfig(config: Record<string, unknown>): ConfigValidationResult

  /**
   * Determine if a step can be retried given the error
   * Some errors (e.g., validation) should not trigger retries
   */
  canRetry(error: StepError): boolean

  /**
   * Default timeout for this step type (in seconds)
   * Can be overridden per-step in configuration
   */
  getDefaultTimeout(): number

  /**
   * Human-readable description of what this step does
   * Used in UI and logs
   */
  getDescription(): string
}

/**
 * Symbol for dependency injection
 */
export const STEP_EXECUTOR = Symbol("STEP_EXECUTOR")
