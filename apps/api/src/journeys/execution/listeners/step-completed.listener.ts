import { Inject, Injectable } from "@nestjs/common"
import { EventEmitter2, OnEvent } from "@nestjs/event-emitter"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { JourneyExecutionsRepository } from "../../repositories/journey-executions.repository"
import { JourneysRepository } from "../../repositories/journeys.repository"
import {
  ExecuteStepEvent,
  JourneyExecutionEventNames,
  JourneyStepCompletedEvent,
} from "../events/journey-execution.events"
import { JourneyExecutionService } from "../services/journey-execution.service"
import { StepProgressionService } from "../services/step-progression.service"

/**
 * Listener for JourneyStepCompletedEvent
 * Determines next step and triggers its execution
 */
@Injectable()
export class StepCompletedListener {
  constructor(
    @Inject(getLoggerToken(StepCompletedListener.name))
    private readonly logger: CrocovaLogger,
    private readonly eventEmitter: EventEmitter2,
    private readonly journeyExecutionService: JourneyExecutionService,
    private readonly executionsRepository: JourneyExecutionsRepository,
    private readonly journeysRepository: JourneysRepository,
    private readonly stepProgression: StepProgressionService
  ) {}

  @OnEvent(JourneyExecutionEventNames.STEP_COMPLETED)
  async handle(event: JourneyStepCompletedEvent): Promise<void> {
    this.logger.log("Handling step completed", {
      executionId: event.executionId,
      stepId: event.stepId,
      durationMs: event.durationMs,
    })

    try {
      const execution = await this.executionsRepository.findByIdWithDetails(event.executionId)
      if (!execution) {
        this.logger.error("Execution not found", { executionId: event.executionId })
        return
      }

      // Get journey steps
      const journey = await this.journeysRepository.findById(execution.journeyId)
      if (!journey) {
        this.logger.error("Journey not found", { journeyId: execution.journeyId })
        return
      }

      // Find completed step and determine next
      const completedStep = journey.steps.find((s) => s.id === event.stepId)
      if (!completedStep) {
        this.logger.error("Completed step not found", { stepId: event.stepId })
        return
      }

      const progression = this.stepProgression.resolveNextStep(completedStep, journey.steps)

      this.logger.log("Step progression resolved", {
        executionId: event.executionId,
        completedStepId: event.stepId,
        nextStepId: progression.nextStep?.id || null,
        reason: progression.reason,
      })

      if (progression.nextStep) {
        // Emit event to execute next step
        this.eventEmitter.emit(
          ExecuteStepEvent.eventName,
          new ExecuteStepEvent(
            event.executionId,
            progression.nextStep.id,
            journey.steps,
            execution.context
          )
        )
      } else {
        // No more steps - complete journey
        await this.journeyExecutionService.completeExecution(event.executionId)
      }
    } catch (error) {
      this.logger.error("Failed to handle step completed", {
        error: error instanceof Error ? error.message : String(error),
        executionId: event.executionId,
      })
    }
  }
}
