import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  JourneyExecutionEventNames,
  JourneyStepTimedOutEvent,
} from "../events/journey-execution.events"
import { JourneyExecutionService } from "../services/journey-execution.service"

/**
 * Listener for JourneyStepTimedOutEvent
 * Fails the journey on timeout
 */
@Injectable()
export class StepTimeoutListener {
  constructor(
    @Inject(getLoggerToken(StepTimeoutListener.name))
    private readonly logger: CrocovaLogger,
    private readonly journeyExecutionService: JourneyExecutionService
  ) {}

  @OnEvent(JourneyExecutionEventNames.STEP_TIMED_OUT)
  async handle(event: JourneyStepTimedOutEvent): Promise<void> {
    this.logger.log("Handling step timed out", {
      executionId: event.executionId,
      stepId: event.stepId,
      timeoutSeconds: event.timeoutSeconds,
    })

    try {
      // Fail the journey
      await this.journeyExecutionService.failExecution(
        event.executionId,
        `Step timed out after ${event.timeoutSeconds} seconds`,
        "TIMEOUT"
      )
    } catch (error) {
      this.logger.error("Failed to handle step timed out", {
        error: error instanceof Error ? error.message : String(error),
        executionId: event.executionId,
      })
    }
  }
}
