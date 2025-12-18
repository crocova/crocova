import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  JourneyExecutionEventNames,
  JourneyStepFailedEvent,
} from "../events/journey-execution.events"
import { JourneyExecutionService } from "../services/journey-execution.service"

/**
 * Listener for JourneyStepFailedEvent
 * Fails the journey if not retrying
 */
@Injectable()
export class StepFailedListener {
  constructor(
    @Inject(getLoggerToken(StepFailedListener.name))
    private readonly logger: CrocovaLogger,
    private readonly journeyExecutionService: JourneyExecutionService
  ) {}

  @OnEvent(JourneyExecutionEventNames.STEP_FAILED)
  async handle(event: JourneyStepFailedEvent): Promise<void> {
    this.logger.log("Handling step failed", {
      executionId: event.executionId,
      stepId: event.stepId,
      errorCode: event.errorCode,
      willRetry: event.willRetry,
    })

    try {
      // If not retrying, fail the journey
      if (!event.willRetry) {
        await this.journeyExecutionService.failExecution(
          event.executionId,
          event.error,
          event.errorCode
        )
      }
      // If willRetry is true, retry event will be handled by StepRetryListener
    } catch (error) {
      this.logger.error("Failed to handle step failed", {
        error: error instanceof Error ? error.message : String(error),
        executionId: event.executionId,
      })
    }
  }
}
