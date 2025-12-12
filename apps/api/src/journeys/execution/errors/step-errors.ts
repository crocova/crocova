import { StepError, StepErrorCode } from "../interfaces"

/**
 * Custom error class for step execution failures
 * Provides factory methods for common error types
 */
export class StepExecutionError extends Error {
  constructor(
    public readonly code: StepErrorCode,
    message: string,
    public readonly retryable: boolean = false,
    public readonly details?: Record<string, unknown>,
    public readonly originalError?: Error
  ) {
    super(message)
    this.name = "StepExecutionError"
  }

  /**
   * Convert to StepError interface for serialization
   */
  toStepError(): StepError {
    return {
      code: this.code,
      message: this.message,
      details: this.details,
      retryable: this.retryable,
      originalError: this.originalError,
    }
  }

  /**
   * Factory: Step timed out
   */
  static timeout(stepName: string, timeoutSeconds: number): StepExecutionError {
    return new StepExecutionError(
      StepErrorCode.TIMEOUT,
      `Step "${stepName}" timed out after ${timeoutSeconds} seconds`,
      true,
      { timeoutSeconds }
    )
  }

  /**
   * Factory: External service error (API call failed)
   */
  static externalService(service: string, error: Error): StepExecutionError {
    return new StepExecutionError(
      StepErrorCode.EXTERNAL_SERVICE_ERROR,
      `External service "${service}" error: ${error.message}`,
      true,
      { service },
      error
    )
  }

  /**
   * Factory: Rate limited by external service
   */
  static rateLimited(service: string, retryAfterMs?: number): StepExecutionError {
    return new StepExecutionError(
      StepErrorCode.RATE_LIMITED,
      `Rate limited by "${service}"${retryAfterMs ? `, retry after ${retryAfterMs}ms` : ""}`,
      true,
      { service, retryAfterMs }
    )
  }

  /**
   * Factory: Network error
   */
  static networkError(message: string, error?: Error): StepExecutionError {
    return new StepExecutionError(StepErrorCode.NETWORK_ERROR, message, true, undefined, error)
  }

  /**
   * Factory: Validation error (invalid input/config)
   */
  static validation(message: string, details?: Record<string, unknown>): StepExecutionError {
    return new StepExecutionError(StepErrorCode.VALIDATION_ERROR, message, false, details)
  }

  /**
   * Factory: Configuration error (step misconfigured)
   */
  static configuration(message: string, details?: Record<string, unknown>): StepExecutionError {
    return new StepExecutionError(StepErrorCode.CONFIGURATION_ERROR, message, false, details)
  }

  /**
   * Factory: Permission denied
   */
  static permissionDenied(resource: string, action: string): StepExecutionError {
    return new StepExecutionError(
      StepErrorCode.PERMISSION_DENIED,
      `Permission denied: cannot ${action} ${resource}`,
      false,
      { resource, action }
    )
  }

  /**
   * Factory: Resource not found
   */
  static resourceNotFound(resourceType: string, resourceId: string): StepExecutionError {
    return new StepExecutionError(
      StepErrorCode.RESOURCE_NOT_FOUND,
      `${resourceType} not found: ${resourceId}`,
      false,
      { resourceType, resourceId }
    )
  }

  /**
   * Factory: Business rule violation
   */
  static businessRuleViolation(
    rule: string,
    details?: Record<string, unknown>
  ): StepExecutionError {
    return new StepExecutionError(
      StepErrorCode.BUSINESS_RULE_VIOLATION,
      `Business rule violation: ${rule}`,
      false,
      details
    )
  }

  /**
   * Factory: Internal error (unexpected system failure)
   */
  static internalError(message: string, error?: Error): StepExecutionError {
    return new StepExecutionError(StepErrorCode.INTERNAL_ERROR, message, false, undefined, error)
  }

  /**
   * Factory: Unknown error (fallback)
   */
  static unknown(error: Error): StepExecutionError {
    return new StepExecutionError(
      StepErrorCode.UNKNOWN_ERROR,
      error.message || "An unknown error occurred",
      false,
      undefined,
      error
    )
  }

  /**
   * Factory: Create from any Error
   * Attempts to categorize the error appropriately
   */
  static fromError(error: Error | unknown): StepExecutionError {
    if (error instanceof StepExecutionError) {
      return error
    }

    if (error instanceof Error) {
      // Attempt to categorize common error types
      const message = error.message.toLowerCase()

      if (message.includes("timeout") || message.includes("timed out")) {
        return StepExecutionError.timeout("unknown", 0)
      }

      if (
        message.includes("network") ||
        message.includes("econnrefused") ||
        message.includes("enotfound")
      ) {
        return StepExecutionError.networkError(error.message, error)
      }

      if (message.includes("rate limit") || message.includes("too many requests")) {
        return StepExecutionError.rateLimited("unknown")
      }

      if (
        message.includes("permission") ||
        message.includes("forbidden") ||
        message.includes("unauthorized")
      ) {
        return StepExecutionError.permissionDenied("unknown", "access")
      }

      if (message.includes("not found")) {
        return StepExecutionError.resourceNotFound("unknown", "unknown")
      }

      return StepExecutionError.unknown(error)
    }

    return StepExecutionError.unknown(new Error(String(error)))
  }
}
