import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { JourneyExecutionsRepository } from "../../repositories/journey-executions.repository"
import { JourneyEventsService } from "../../services/journey-events.service"
import {
  JourneyExecutionEventNames,
  JourneyStepCompletedEvent,
  JourneyStepFailedEvent,
  JourneyStepRetryingEvent,
  JourneyStepTimedOutEvent,
} from "../events/journey-execution.events"
import { JourneyExecutionService } from "../services/journey-execution.service"

/**
 * Event listener for step execution lifecycle events.
 *
 * Responsibilities:
 * 1. Listen for step completion events and progress to next step
 * 2. Listen for step failure events and handle branching/termination
 * 3. Listen for retry events and schedule retry attempts
 * 4. Log events to audit trail
 *
 * Follows Single Responsibility Principle - only handles step lifecycle progression
 */
@Injectable()
export class StepProgressionListener {
  constructor(
    @Inject(getLoggerToken(StepProgressionListener.name))
    private readonly logger: CrocovaLogger,
    private readonly journeyExecutionService: JourneyExecutionService,
    private readonly journeyEventsService: JourneyEventsService,
    private readonly executionsRepository: JourneyExecutionsRepository
  ) {}

  /**
   * Handle step completed events
   * Progress the journey to the next step
   */
  @OnEvent(JourneyExecutionEventNames.STEP_COMPLETED)
  async handleStepCompleted(event: JourneyStepCompletedEvent): Promise<void> {
    this.logger.log("Handling step completed event", {
      stepExecutionId: event.stepExecutionId,
      executionId: event.executionId,
      stepId: event.stepId,
      durationMs: event.durationMs,
    })

    try {
      // Get the execution to retrieve journey and organization info
      const execution = await this.executionsRepository.findByIdWithDetails(event.executionId)

      if (!execution) {
        this.logger.error("Execution not found for step completed event", {
          executionId: event.executionId,
        })
        return
      }

      // Log the event to audit trail
      await this.journeyEventsService.logStepExecutionCompleted(
        execution.journeyId,
        event.executionId,
        event.stepId,
        execution.organizationId,
        event.durationMs
      )

      // Process next step (this will handle branching, END detection, etc.)
      await this.journeyExecutionService.processNextStepPublic(event.executionId)
    } catch (error) {
      this.logger.error("Failed to handle step completed event", {
        error: error instanceof Error ? error.message : String(error),
        stepExecutionId: event.stepExecutionId,
        executionId: event.executionId,
      })
    }
  }

  /**
   * Handle step failed events
   * Log failure and handle based on willRetry flag
   */
  @OnEvent(JourneyExecutionEventNames.STEP_FAILED)
  async handleStepFailed(event: JourneyStepFailedEvent): Promise<void> {
    this.logger.log("Handling step failed event", {
      stepExecutionId: event.stepExecutionId,
      executionId: event.executionId,
      stepId: event.stepId,
      errorCode: event.errorCode,
      willRetry: event.willRetry,
      retryCount: event.retryCount,
    })

    try {
      // Get the execution to retrieve journey and organization info
      const execution = await this.executionsRepository.findByIdWithDetails(event.executionId)

      if (!execution) {
        this.logger.error("Execution not found for step failed event", {
          executionId: event.executionId,
        })
        return
      }

      // Log the failure to audit trail
      await this.journeyEventsService.logStepExecutionFailed(
        execution.journeyId,
        event.executionId,
        event.stepId,
        execution.organizationId,
        event.error,
        event.errorCode,
        event.willRetry
      )

      // If not retrying, process next step (this will handle failure branching or termination)
      if (!event.willRetry) {
        // The journey execution service will handle branching to onFailureStepId or failing the journey
        await this.journeyExecutionService.processNextStepPublic(event.executionId)
      }
      // If willRetry is true, the retry will be scheduled separately
    } catch (error) {
      this.logger.error("Failed to handle step failed event", {
        error: error instanceof Error ? error.message : String(error),
        stepExecutionId: event.stepExecutionId,
        executionId: event.executionId,
      })
    }
  }

  /**
   * Handle step timed out events
   * Log timeout and process failure branching
   */
  @OnEvent(JourneyExecutionEventNames.STEP_TIMED_OUT)
  async handleStepTimedOut(event: JourneyStepTimedOutEvent): Promise<void> {
    this.logger.log("Handling step timed out event", {
      stepExecutionId: event.stepExecutionId,
      executionId: event.executionId,
      stepId: event.stepId,
      timeoutSeconds: event.timeoutSeconds,
    })

    try {
      // Get the execution to retrieve journey and organization info
      const execution = await this.executionsRepository.findByIdWithDetails(event.executionId)

      if (!execution) {
        this.logger.error("Execution not found for step timed out event", {
          executionId: event.executionId,
        })
        return
      }

      // Log timeout as a step failure
      await this.journeyEventsService.logStepExecutionFailed(
        execution.journeyId,
        event.executionId,
        event.stepId,
        execution.organizationId,
        `Step timed out after ${event.timeoutSeconds} seconds`,
        "TIMEOUT",
        false // willRetry - typically timeouts don't retry
      )

      // Process next step (will handle failure branching)
      await this.journeyExecutionService.processNextStepPublic(event.executionId)
    } catch (error) {
      this.logger.error("Failed to handle step timed out event", {
        error: error instanceof Error ? error.message : String(error),
        stepExecutionId: event.stepExecutionId,
        executionId: event.executionId,
      })
    }
  }

  /**
   * Handle step retrying events
   * Log retry attempt and schedule the retry execution
   */
  @OnEvent(JourneyExecutionEventNames.STEP_RETRYING)
  async handleStepRetrying(event: JourneyStepRetryingEvent): Promise<void> {
    this.logger.log("Handling step retrying event", {
      stepExecutionId: event.stepExecutionId,
      executionId: event.executionId,
      stepId: event.stepId,
      retryAttempt: event.retryAttempt,
      maxRetries: event.maxRetries,
      delayMs: event.delayMs,
    })

    try {
      // Get the execution to retrieve journey and organization info
      const execution = await this.executionsRepository.findByIdWithDetails(event.executionId)

      if (!execution) {
        this.logger.error("Execution not found for step retrying event", {
          executionId: event.executionId,
        })
        return
      }

      // Log the retry to audit trail
      await this.journeyEventsService.logStepExecutionRetried(
        execution.journeyId,
        event.executionId,
        event.stepId,
        execution.organizationId,
        event.retryAttempt
      )

      // Schedule the retry after the delay
      // Using setTimeout for simple retry scheduling without external queue
      setTimeout(async () => {
        try {
          this.logger.log("Executing scheduled retry", {
            stepExecutionId: event.stepExecutionId,
            executionId: event.executionId,
            retryAttempt: event.retryAttempt,
          })

          // Re-execute the step with incremented retry count
          await this.journeyExecutionService.retryStep(
            event.executionId,
            event.stepExecutionId,
            event.retryAttempt
          )
        } catch (retryError) {
          this.logger.error("Failed to execute retry", {
            error: retryError instanceof Error ? retryError.message : String(retryError),
            stepExecutionId: event.stepExecutionId,
            executionId: event.executionId,
          })
        }
      }, event.delayMs)
    } catch (error) {
      this.logger.error("Failed to handle step retrying event", {
        error: error instanceof Error ? error.message : String(error),
        stepExecutionId: event.stepExecutionId,
        executionId: event.executionId,
      })
    }
  }
}
