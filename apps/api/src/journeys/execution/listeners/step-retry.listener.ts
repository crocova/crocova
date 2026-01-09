import { InjectQueue } from "@nestjs/bull"
import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"
import { Queue } from "bull"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  JourneyExecutionEventNames,
  JourneyStepRetryingEvent,
} from "../events/journey-execution.events"
import { RetryStepJobData } from "../processors/retry-queue.processor"

/**
 * Listener for JourneyStepRetryingEvent
 * Schedules retry using Bull queue for durability
 *
 * Uses Redis-backed Bull queue instead of setTimeout to ensure
 * retries survive server restarts.
 */
@Injectable()
export class StepRetryListener {
  constructor(
    @Inject(getLoggerToken(StepRetryListener.name))
    private readonly logger: CrocovaLogger,
    @InjectQueue("journey-retry")
    private readonly retryQueue: Queue<RetryStepJobData>
  ) {}

  @OnEvent(JourneyExecutionEventNames.STEP_RETRYING)
  async handle(event: JourneyStepRetryingEvent): Promise<void> {
    this.logger.log("Scheduling retry via Bull queue", {
      executionId: event.executionId,
      stepId: event.stepId,
      retryAttempt: event.retryAttempt,
      delayMs: event.delayMs,
    })

    try {
      // Add job to Bull queue with delay
      const job = await this.retryQueue.add(
        "retry-step",
        {
          executionId: event.executionId,
          stepExecutionId: event.stepExecutionId,
          stepId: event.stepId,
          journeyId: "", // Will be fetched by processor if needed
          retryAttempt: event.retryAttempt,
        },
        {
          delay: event.delayMs,
          attempts: 1, // Don't retry the retry - our own retry logic handles this
          removeOnComplete: true,
          removeOnFail: false, // Keep failed jobs for debugging
        }
      )

      this.logger.log("Retry job queued successfully", {
        jobId: job.id,
        executionId: event.executionId,
        stepId: event.stepId,
        delayMs: event.delayMs,
      })
    } catch (error) {
      this.logger.error("Failed to queue retry job", {
        error: error instanceof Error ? error.message : String(error),
        executionId: event.executionId,
        stepId: event.stepId,
      })
      // Don't throw - step is already marked for retry, it will be recovered by orphan recovery
    }
  }
}
