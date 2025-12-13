import { CrocovaLogger } from "@crocova/logger"

import {
  ConfigValidationResult,
  IStepExecutor,
  StepError,
  StepErrorCode,
  StepExecutionContext,
  StepExecutionResult,
} from "../interfaces"

/**
 * Abstract base class for step executors
 * Provides common functionality and enforces the executor contract
 *
 * Follows Template Method pattern - subclasses implement executeInternal()
 */
export abstract class BaseStepExecutor implements IStepExecutor {
  protected abstract readonly logger: CrocovaLogger

  /**
   * Step type name for logging
   */
  protected abstract readonly stepTypeName: string

  /**
   * Execute the step with error handling wrapper
   * Subclasses should implement executeInternal() instead
   */
  async execute(context: StepExecutionContext): Promise<StepExecutionResult> {
    // Check if already cancelled before starting
    if (context.abortSignal?.aborted) {
      return {
        success: false,
        output: {},
        error: {
          code: StepErrorCode.CANCELLED,
          message: "Step was cancelled before execution",
          retryable: false,
        },
      }
    }

    const startTime = Date.now()

    this.logger.log(`Executing ${this.stepTypeName} step`, {
      stepExecutionId: context.stepExecutionId,
      stepName: context.step.name,
      retryAttempt: context.retryAttempt,
    })

    try {
      // Validate configuration before execution
      const validationResult = this.validateConfig(context.step.config)
      if (!validationResult.valid) {
        return {
          success: false,
          output: {},
          error: {
            code: StepErrorCode.CONFIGURATION_ERROR,
            message: `Invalid step configuration: ${validationResult.errors?.join(", ")}`,
            retryable: false,
            details: { validationErrors: validationResult.errors },
          },
        }
      }

      // Execute the step-specific logic
      const result = await this.executeInternal(context)

      const durationMs = Date.now() - startTime

      this.logger.log(`${this.stepTypeName} step ${result.success ? "completed" : "failed"}`, {
        stepExecutionId: context.stepExecutionId,
        success: result.success,
        durationMs,
        isAsync: result.isAsync,
      })

      return result
    } catch (error) {
      const durationMs = Date.now() - startTime

      this.logger.error(`${this.stepTypeName} step threw an exception`, {
        stepExecutionId: context.stepExecutionId,
        error: error instanceof Error ? error.message : String(error),
        durationMs,
      })

      // Convert any thrown error to a StepExecutionResult
      return this.handleException(error)
    }
  }

  /**
   * Internal execution logic - implemented by subclasses
   * Should NOT throw exceptions - return StepExecutionResult instead
   */
  protected abstract executeInternal(context: StepExecutionContext): Promise<StepExecutionResult>

  /**
   * Validate step configuration
   * Override in subclasses for step-specific validation
   */
  abstract validateConfig(config: Record<string, unknown>): ConfigValidationResult

  /**
   * Check if an error is retryable
   * Override in subclasses for step-specific retry logic
   */
  canRetry(error: StepError): boolean {
    // Default: use the error's retryable flag
    return error.retryable
  }

  /**
   * Get default timeout for this step type
   * Override in subclasses for step-specific timeouts
   */
  abstract getDefaultTimeout(): number

  /**
   * Get human-readable description
   */
  abstract getDescription(): string

  /**
   * Handle exceptions and convert to StepExecutionResult
   */
  protected handleException(error: unknown): StepExecutionResult {
    if (error instanceof Error) {
      const message = error.message.toLowerCase()

      // Check for cancellation
      if (message.includes("cancel") || message.includes("abort")) {
        return {
          success: false,
          output: {},
          error: {
            code: StepErrorCode.CANCELLED,
            message: error.message,
            retryable: false,
            originalError: error,
          },
        }
      }

      // Categorize common error types
      if (message.includes("timeout") || message.includes("timed out")) {
        return {
          success: false,
          output: {},
          error: {
            code: StepErrorCode.TIMEOUT,
            message: error.message,
            retryable: true,
            originalError: error,
          },
        }
      }

      if (message.includes("network") || message.includes("econnrefused")) {
        return {
          success: false,
          output: {},
          error: {
            code: StepErrorCode.NETWORK_ERROR,
            message: error.message,
            retryable: true,
            originalError: error,
          },
        }
      }

      if (message.includes("rate limit") || message.includes("429")) {
        return {
          success: false,
          output: {},
          error: {
            code: StepErrorCode.RATE_LIMITED,
            message: error.message,
            retryable: true,
            originalError: error,
          },
        }
      }

      return {
        success: false,
        output: {},
        error: {
          code: StepErrorCode.INTERNAL_ERROR,
          message: error.message,
          retryable: false,
          originalError: error,
        },
      }
    }

    return {
      success: false,
      output: {},
      error: {
        code: StepErrorCode.UNKNOWN_ERROR,
        message: String(error),
        retryable: false,
      },
    }
  }

  /**
   * Helper to create a success result
   */
  protected success(output: Record<string, unknown>): StepExecutionResult {
    return {
      success: true,
      output,
    }
  }

  /**
   * Helper to create an async result (step continues in background)
   */
  protected async_(callbackId: string, output: Record<string, unknown> = {}): StepExecutionResult {
    return {
      success: true,
      output,
      isAsync: true,
      callbackId,
    }
  }

  /**
   * Helper to create a failure result
   */
  protected failure(
    code: StepErrorCode,
    message: string,
    retryable: boolean = false,
    details?: Record<string, unknown>
  ): StepExecutionResult {
    return {
      success: false,
      output: {},
      error: {
        code,
        message,
        retryable,
        details,
      },
    }
  }
}
