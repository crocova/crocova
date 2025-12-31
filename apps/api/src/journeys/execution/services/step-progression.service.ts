import { Inject, Injectable } from "@nestjs/common"
import { JourneyStepType } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { JourneyStepWithNotificationsDto } from "../../dtos/journey-step.dto"
import { IStepProgressionResolver, ProgressionReason, StepProgressionResult } from "../interfaces"

/**
 * Service for resolving linear step progression in journey execution
 *
 * Steps execute linearly by orderIndex. If a step fails after retries exhausted,
 * the journey fails (handled in JourneyExecutionService).
 *
 * Follows Single Responsibility Principle - only handles step progression
 */
@Injectable()
export class StepProgressionService implements IStepProgressionResolver {
  constructor(
    @Inject(getLoggerToken(StepProgressionService.name))
    private readonly logger: CrocovaLogger
  ) {}

  /**
   * Determine the next step based on linear orderIndex
   *
   * Logic:
   * 1. END step type → complete journey
   * 2. Get next enabled step by orderIndex
   * 3. No more steps → complete journey
   *
   * Note: This method should only be called for SUCCESSFUL steps.
   * Failed steps (after retry exhaustion) cause journey failure directly.
   */
  resolveNextStep(
    currentStep: JourneyStepWithNotificationsDto,
    allSteps: JourneyStepWithNotificationsDto[]
  ): StepProgressionResult {
    this.logger.debug(`Resolving next step after ${currentStep.name}`, {
      stepId: currentStep.id,
      stepType: currentStep.type,
    })

    // 1. Handle END step type - journey completes
    if (currentStep.type === JourneyStepType.END) {
      this.logger.debug("Current step is END, journey complete")
      return {
        nextStep: null,
        reason: ProgressionReason.END_OF_JOURNEY,
      }
    }

    // 2. Get next step by orderIndex (linear flow)
    const sortedSteps = this.getSortedEnabledSteps(allSteps)
    const currentIndex = sortedSteps.findIndex((s) => s.id === currentStep.id)
    const nextIndex = currentIndex + 1

    if (nextIndex < sortedSteps.length) {
      const nextStep = sortedSteps[nextIndex]
      this.logger.debug(`Linear flow to next step: ${nextStep.name}`)
      return {
        nextStep,
        reason: ProgressionReason.LINEAR_FLOW,
      }
    }

    // 3. No more steps - journey completes
    this.logger.debug("No more steps, journey complete")
    return {
      nextStep: null,
      reason: ProgressionReason.END_OF_JOURNEY,
    }
  }

  /**
   * Get steps sorted by orderIndex, filtered to enabled only
   * Excludes trigger step (APPLICATION_RECEIVED) as it's not executable
   */
  private getSortedEnabledSteps(
    steps: JourneyStepWithNotificationsDto[]
  ): JourneyStepWithNotificationsDto[] {
    return [...steps]
      .filter((s) => s.isEnabled && s.type !== JourneyStepType.APPLICATION_RECEIVED)
      .sort((a, b) => a.orderIndex.localeCompare(b.orderIndex, undefined, { numeric: true }))
  }
}
