import { JourneyStepWithNotificationsDto } from "../../dtos/journey-step.dto"

/**
 * Reasons for step progression
 *
 * Steps execute linearly by orderIndex.
 * If a step fails after retries exhausted, the journey fails.
 */
export enum ProgressionReason {
  /** Default: next step by orderIndex */
  LINEAR_FLOW = "LINEAR_FLOW",
  /** No more steps / END step reached */
  END_OF_JOURNEY = "END_OF_JOURNEY",
}

/**
 * Result of step progression resolution
 */
export interface StepProgressionResult {
  /** Next step to execute, null if journey should complete */
  nextStep: JourneyStepWithNotificationsDto | null
  /** Reason for the decision */
  reason: ProgressionReason
}

/**
 * Step Progression Resolver Interface
 * Determines next step based on linear orderIndex
 *
 * Note: This method should only be called for SUCCESSFUL steps.
 * Failed steps (after retry exhaustion) cause journey failure directly
 * in JourneyExecutionService.
 */
export interface IStepProgressionResolver {
  /**
   * Determine the next step based on linear flow
   *
   * Logic:
   * 1. END step type → complete journey
   * 2. Get next enabled step by orderIndex
   * 3. No more steps → complete journey
   */
  resolveNextStep(
    currentStep: JourneyStepWithNotificationsDto,
    allSteps: JourneyStepWithNotificationsDto[]
  ): StepProgressionResult
}
