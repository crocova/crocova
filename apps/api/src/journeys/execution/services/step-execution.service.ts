import { Injectable, Logger } from "@nestjs/common"
import { EventEmitter2 } from "@nestjs/event-emitter"
import { JourneyStepType } from "@prisma/client"

import { StepExecutionDto, StepExecutionWithDetailsDto } from "../../dtos/step-execution.dto"
import { StepExecutionsRepository } from "../../repositories/step-executions.repository"
import {
  JourneyStepCompletedEvent,
  JourneyStepFailedEvent,
  JourneyStepRetryingEvent,
  JourneyStepStartedEvent,
  JourneyStepTimedOutEvent,
} from "../events"
import { StepExecutorRegistry } from "../executors"
import { StepError, StepErrorCode, StepExecutionContext, StepExecutionResult } from "../interfaces"
import { RetryDecision, RetryStrategyService } from "./retry-strategy.service"

/**
 * Service for executing individual journey steps
 * Handles timeout enforcement, retry logic, and error categorization
 *
 * Follows Single Responsibility Principle - only handles step execution
 */
@Injectable()
export class StepExecutionService {
  private readonly logger = new Logger(StepExecutionService.name)

  constructor(
    private readonly stepExecutionsRepository: StepExecutionsRepository,
    private readonly stepExecutorRegistry: StepExecutorRegistry,
    private readonly retryStrategy: RetryStrategyService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  /**
   * Execute a step with full isolation, timeout, and retry handling
   */
  async executeStep(
    stepExecution: StepExecutionWithDetailsDto,
    context: StepExecutionContext
  ): Promise<StepExecutionResult> {
    const startTime = Date.now()

    this.logger.log("Starting step execution", {
      stepExecutionId: stepExecution.id,
      stepId: stepExecution.stepId,
      stepType: stepExecution.step?.type,
      stepName: stepExecution.step?.name,
      retryAttempt: context.retryAttempt,
    })

    // Mark step as running
    await this.stepExecutionsRepository.markStarted(stepExecution.id)

    // Emit step started event
    this.eventEmitter.emit(
      JourneyStepStartedEvent.eventName,
      new JourneyStepStartedEvent(
        stepExecution.id,
        context.executionId,
        stepExecution.stepId,
        stepExecution.step?.type || "UNKNOWN",
        stepExecution.step?.name || "Unknown Step"
      )
    )

    try {
      // Get executor for this step type
      const stepType = (stepExecution.step?.type as JourneyStepType) || JourneyStepType.END
      const executor = this.stepExecutorRegistry.getExecutor(stepType)

      // Determine timeout
      const timeoutSeconds = context.step.timeoutSeconds ?? executor.getDefaultTimeout()

      // Execute with timeout and abort support
      const result = await this.executeWithTimeout(
        (signal) => {
          // Attach abort signal to context for executor use
          const contextWithSignal = { ...context, abortSignal: signal }
          return executor.execute(contextWithSignal)
        },
        timeoutSeconds,
        context.step.name
      )

      const durationMs = Date.now() - startTime

      // Handle result
      if (result.success) {
        return await this.handleSuccess(stepExecution.id, context, result, durationMs)
      } else {
        return await this.handleFailure(stepExecution.id, context, result, durationMs)
      }
    } catch (error) {
      const durationMs = Date.now() - startTime

      this.logger.error("Step execution threw exception", {
        stepExecutionId: stepExecution.id,
        error: error instanceof Error ? error.message : String(error),
        durationMs,
      })

      // Convert exception to failure result
      const failureResult: StepExecutionResult = {
        success: false,
        output: {},
        error: {
          code: StepErrorCode.INTERNAL_ERROR,
          message: error instanceof Error ? error.message : String(error),
          retryable: false,
        },
      }

      return await this.handleFailure(stepExecution.id, context, failureResult, durationMs)
    }
  }

  /**
   * Execute a function with timeout and AbortController support
   * The abort signal is passed to the executor so it can cancel long-running operations
   */
  private async executeWithTimeout<T>(
    fn: (signal: AbortSignal) => Promise<T>,
    timeoutSeconds: number,
    stepName: string
  ): Promise<T> {
    const controller = new AbortController()
    const timeoutMs = timeoutSeconds * 1000

    const timeoutId = setTimeout(() => {
      controller.abort()
    }, timeoutMs)

    try {
      const result = await fn(controller.signal)
      clearTimeout(timeoutId)
      return result
    } catch (error) {
      clearTimeout(timeoutId)
      // Check if this was a timeout (abort was triggered)
      if (controller.signal.aborted) {
        throw new TimeoutError(`Step "${stepName}" timed out after ${timeoutSeconds} seconds`)
      }
      throw error
    }
  }

  /**
   * Handle successful step execution
   */
  private async handleSuccess(
    stepExecutionId: string,
    context: StepExecutionContext,
    result: StepExecutionResult,
    durationMs: number
  ): Promise<StepExecutionResult> {
    this.logger.log("Step completed successfully", {
      stepExecutionId,
      durationMs,
      isAsync: result.isAsync,
    })

    // Handle async steps differently
    if (result.isAsync && result.callbackId) {
      await this.stepExecutionsRepository.markWaiting(stepExecutionId, result.callbackId)
      return result
    }

    // Mark as completed
    await this.stepExecutionsRepository.markCompleted(stepExecutionId, result.output, durationMs)

    // Emit completion event
    this.eventEmitter.emit(
      JourneyStepCompletedEvent.eventName,
      new JourneyStepCompletedEvent(
        stepExecutionId,
        context.executionId,
        context.step.id,
        result.output,
        durationMs
      )
    )

    return result
  }

  /**
   * Handle failed step execution
   */
  private async handleFailure(
    stepExecutionId: string,
    context: StepExecutionContext,
    result: StepExecutionResult,
    durationMs: number
  ): Promise<StepExecutionResult> {
    const error = result.error || {
      code: StepErrorCode.UNKNOWN_ERROR,
      message: "Unknown error occurred",
      retryable: false,
    }

    this.logger.warn("Step execution failed", {
      stepExecutionId,
      errorCode: error.code,
      errorMessage: error.message,
      retryable: error.retryable,
      durationMs,
    })

    // Check if we should retry
    const retryDecision = this.checkRetry(error, context)

    if (retryDecision.shouldRetry) {
      return await this.scheduleRetry(stepExecutionId, context, error, retryDecision)
    }

    // No retry - mark as failed
    await this.stepExecutionsRepository.markFailed(
      stepExecutionId,
      error.message,
      error.code,
      durationMs
    )

    // Emit failure event
    this.eventEmitter.emit(
      JourneyStepFailedEvent.eventName,
      new JourneyStepFailedEvent(
        stepExecutionId,
        context.executionId,
        context.step.id,
        error.message,
        error.code,
        false, // willRetry
        context.retryAttempt
      )
    )

    return result
  }

  /**
   * Check if a failed step should be retried
   */
  private checkRetry(error: StepError, context: StepExecutionContext): RetryDecision {
    return this.retryStrategy.shouldRetry(
      error,
      context.retryAttempt,
      context.step.maxRetries,
      context.step.retryDelayMs
    )
  }

  /**
   * Schedule a retry for a failed step
   */
  private async scheduleRetry(
    stepExecutionId: string,
    context: StepExecutionContext,
    error: StepError,
    retryDecision: RetryDecision
  ): Promise<StepExecutionResult> {
    this.logger.log("Scheduling step retry", {
      stepExecutionId,
      retryAttempt: context.retryAttempt + 1,
      maxRetries: context.step.maxRetries,
      delayMs: retryDecision.delayMs,
    })

    // Increment retry count in database
    await this.stepExecutionsRepository.incrementRetryCount(stepExecutionId)

    // Emit retry event
    this.eventEmitter.emit(
      JourneyStepRetryingEvent.eventName,
      new JourneyStepRetryingEvent(
        stepExecutionId,
        context.executionId,
        context.step.id,
        context.retryAttempt + 1,
        context.step.maxRetries,
        retryDecision.delayMs
      )
    )

    // Emit failure event (with willRetry = true)
    this.eventEmitter.emit(
      JourneyStepFailedEvent.eventName,
      new JourneyStepFailedEvent(
        stepExecutionId,
        context.executionId,
        context.step.id,
        error.message,
        error.code,
        true, // willRetry
        context.retryAttempt
      )
    )

    // Return a result that indicates retry is scheduled
    // The actual retry will be handled by the journey execution service
    return {
      success: false,
      output: {},
      error: {
        ...error,
        details: {
          ...error.details,
          willRetry: true,
          retryDelayMs: retryDecision.delayMs,
          nextRetryAttempt: context.retryAttempt + 1,
        },
      },
    }
  }

  /**
   * Handle step timeout
   */
  async handleTimeout(stepExecutionId: string, timeoutSeconds: number): Promise<void> {
    this.logger.warn("Step timed out", {
      stepExecutionId,
      timeoutSeconds,
    })

    const stepExecution = await this.stepExecutionsRepository.findByIdWithDetails(stepExecutionId)

    if (!stepExecution) {
      this.logger.error("Step execution not found for timeout handling", { stepExecutionId })
      return
    }

    // Mark as timed out
    await this.stepExecutionsRepository.markTimedOut(stepExecutionId, timeoutSeconds)

    // Emit timeout event
    this.eventEmitter.emit(
      JourneyStepTimedOutEvent.eventName,
      new JourneyStepTimedOutEvent(
        stepExecutionId,
        stepExecution.executionId,
        stepExecution.stepId,
        timeoutSeconds
      )
    )
  }

  /**
   * Get step execution by ID
   */
  async getStepExecution(stepExecutionId: string): Promise<StepExecutionDto | null> {
    return this.stepExecutionsRepository.findById(stepExecutionId)
  }

  /**
   * Get step execution with details
   */
  async getStepExecutionWithDetails(
    stepExecutionId: string
  ): Promise<StepExecutionWithDetailsDto | null> {
    return this.stepExecutionsRepository.findByIdWithDetails(stepExecutionId)
  }

  /**
   * Get all step executions for a journey execution
   */
  async getStepExecutionsByExecutionId(
    executionId: string
  ): Promise<StepExecutionWithDetailsDto[]> {
    return this.stepExecutionsRepository.findByExecutionId(executionId)
  }

  /**
   * Skip a step
   */
  async skipStep(stepExecutionId: string, reason?: string): Promise<StepExecutionDto | null> {
    return this.stepExecutionsRepository.markSkipped(stepExecutionId, reason)
  }

  /**
   * Cancel a step
   */
  async cancelStep(stepExecutionId: string, reason?: string): Promise<StepExecutionDto | null> {
    return this.stepExecutionsRepository.markCancelled(stepExecutionId, reason)
  }
}

/**
 * Custom error for timeout handling
 */
class TimeoutError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "TimeoutError"
  }
}
