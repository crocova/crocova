import { Inject, Injectable } from "@nestjs/common"
import { OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  ExecuteApprovedStepEvent,
  JourneyExecutionEventNames,
} from "../events/journey-execution.events"
import { JourneyExecutionService } from "../services/journey-execution.service"

/**
 * Listener for ExecuteApprovedStepEvent
 * Handles async execution of steps that were approved via manual approval flow.
 * Unlike StepExecutionListener which handles new step executions,
 * this handles existing step executions that were in WAITING state.
 */
@Injectable()
export class StepApprovalListener {
  constructor(
    @Inject(getLoggerToken(StepApprovalListener.name))
    private readonly logger: CrocovaLogger,
    private readonly journeyExecutionService: JourneyExecutionService
  ) {}

  @OnEvent(JourneyExecutionEventNames.EXECUTE_APPROVED_STEP)
  async handle(event: ExecuteApprovedStepEvent): Promise<void> {
    this.logger.log("Handling execute approved step event", {
      executionId: event.executionId,
      stepExecutionId: event.stepExecutionId,
      stepId: event.stepId,
    })

    try {
      await this.journeyExecutionService.executeApprovedStep(
        event.executionId,
        event.stepExecutionId,
        event.stepId
      )
    } catch (error) {
      this.logger.error("Failed to execute approved step", {
        error: error instanceof Error ? error.message : String(error),
        executionId: event.executionId,
        stepExecutionId: event.stepExecutionId,
        stepId: event.stepId,
      })
    }
  }
}
