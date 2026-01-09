import { Process, Processor } from "@nestjs/bull"
import { Inject } from "@nestjs/common"
import { Job } from "bull"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { JourneyExecutionService } from "../services/journey-execution.service"

/**
 * Data structure for retry job payloads
 */
export interface RetryStepJobData {
  executionId: string
  stepExecutionId: string
  stepId: string
  journeyId: string
  retryAttempt: number
}

/**
 * Retry Queue Processor
 *
 * Processes delayed retry jobs from the Bull queue.
 * This ensures retries survive server restarts (unlike setTimeout).
 */
@Processor("journey-retry")
export class RetryQueueProcessor {
  constructor(
    @Inject(getLoggerToken(RetryQueueProcessor.name))
    private readonly logger: CrocovaLogger,
    private readonly journeyExecutionService: JourneyExecutionService
  ) {}

  @Process("retry-step")
  async handleRetry(job: Job<RetryStepJobData>): Promise<void> {
    const { executionId, stepExecutionId, retryAttempt, journeyId } = job.data

    this.logger.log("Processing retry job from queue", {
      jobId: job.id,
      executionId,
      stepExecutionId,
      retryAttempt,
      journeyId,
      delay: job.opts.delay,
    })

    try {
      await this.journeyExecutionService.retryStep(executionId, stepExecutionId, retryAttempt)

      this.logger.log("Retry job completed successfully", {
        jobId: job.id,
        executionId,
        stepExecutionId,
      })
    } catch (error) {
      this.logger.error("Retry job failed", {
        jobId: job.id,
        executionId,
        stepExecutionId,
        error: error instanceof Error ? error.message : String(error),
      })
      // Re-throw to mark job as failed
      throw error
    }
  }
}
