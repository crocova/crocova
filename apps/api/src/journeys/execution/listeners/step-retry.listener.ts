import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  JourneyExecutionEventNames,
  JourneyStepRetryingEvent,
} from "../events/journey-execution.events"
import { JourneyExecutionService } from "../services/journey-execution.service"

/**
 * Listener for JourneyStepRetryingEvent
 * Schedules retry after delay
 */
@Injectable()
export class StepRetryListener {
  constructor(
    @Inject(getLoggerToken(StepRetryListener.name))
    private readonly logger: CrocovaLogger,
    private readonly journeyExecutionService: JourneyExecutionService
  ) {}

  @OnEvent(JourneyExecutionEventNames.STEP_RETRYING)
  async handle(event: JourneyStepRetryingEvent): Promise<void> {
    this.logger.log("Handling step retrying", {
      executionId: event.executionId,
      stepId: event.stepId,
      retryAttempt: event.retryAttempt,
      delayMs: event.delayMs,
    })

    // Schedule retry after delay
    setTimeout(async () => {
      try {
        this.logger.log("Executing retry", {
          executionId: event.executionId,
          retryAttempt: event.retryAttempt,
        })
        await this.journeyExecutionService.retryStep(
          event.executionId,
          event.stepExecutionId,
          event.retryAttempt
        )
      } catch (retryError) {
        this.logger.error("Retry failed", {
          error: retryError instanceof Error ? retryError.message : String(retryError),
          executionId: event.executionId,
        })
      }
    }, event.delayMs)
  }
}
