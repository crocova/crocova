import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { ExecuteStepEvent, JourneyExecutionEventNames } from "../events/journey-execution.events"
import { JourneyExecutionService } from "../services/journey-execution.service"

/**
 * Listener for ExecuteStepEvent
 * Triggers step execution via the execution service
 */
@Injectable()
export class StepExecutionListener {
  constructor(
    @Inject(getLoggerToken(StepExecutionListener.name))
    private readonly logger: CrocovaLogger,
    private readonly journeyExecutionService: JourneyExecutionService
  ) {}

  @OnEvent(JourneyExecutionEventNames.EXECUTE_STEP)
  async handle(event: ExecuteStepEvent): Promise<void> {
    this.logger.log("Handling execute step event", {
      executionId: event.executionId,
      stepId: event.stepId,
    })

    try {
      await this.journeyExecutionService.executeStep(
        event.executionId,
        event.stepId,
        event.steps,
        event.context
      )
    } catch (error) {
      this.logger.error("Failed to execute step", {
        error: error instanceof Error ? error.message : String(error),
        executionId: event.executionId,
        stepId: event.stepId,
      })
    }
  }
}
