import { JourneyStepWithNotificationsDto } from "../../dtos/journey-step.dto"
import { StepExecutionResult } from "./step-executor.interface"

/**
 * Reasons for branching decisions
 */
export enum BranchReason {
  /** Default: next step by orderIndex */
  LINEAR_FLOW = "LINEAR_FLOW",
  /** Explicit nextStepId on success */
  SUCCESS_BRANCH = "SUCCESS_BRANCH",
  /** Explicit onFailureStepId on failure */
  FAILURE_BRANCH = "FAILURE_BRANCH",
  /** No more steps / END step reached */
  END_OF_JOURNEY = "END_OF_JOURNEY",
}

/**
 * Result of branching resolution
 */
export interface BranchResolutionResult {
  /** Next step to execute, null if journey should complete */
  nextStep: JourneyStepWithNotificationsDto | null
  /** Reason for the branching decision */
  reason: BranchReason
  /** Steps that were skipped (if any) */
  skippedStepIds?: string[]
}

/**
 * Types of DAG validation errors
 */
export type DAGValidationErrorType =
  | "CYCLE_DETECTED"
  | "ORPHAN_STEP"
  | "MISSING_REFERENCE"
  | "UNREACHABLE_STEP"

/**
 * DAG validation error details
 */
export interface DAGValidationError {
  type: DAGValidationErrorType
  message: string
  affectedStepIds: string[]
}

/**
 * DAG validation result
 */
export interface DAGValidationResult {
  valid: boolean
  errors?: DAGValidationError[]
}

/**
 * Branching Resolver Interface
 * Determines next step based on current step result and journey definition
 */
export interface IBranchingResolver {
  /**
   * Determine the next step based on current step result and journey definition
   *
   * Priority order:
   * 1. END step type → complete journey
   * 2. Failure + onFailureStepId → branch to failure step
   * 3. Failure without branch → execution fails
   * 4. Success + nextStepId → branch to success step
   * 5. Linear flow by orderIndex
   * 6. No more steps → complete journey
   */
  resolveNextStep(
    currentStep: JourneyStepWithNotificationsDto,
    allSteps: JourneyStepWithNotificationsDto[],
    stepResult: StepExecutionResult
  ): BranchResolutionResult

  /**
   * Validate journey DAG for cycles and unreachable steps
   * Should be called before activating a journey
   */
  validateDAG(steps: JourneyStepWithNotificationsDto[]): DAGValidationResult

  /**
   * Get all possible paths through the journey (for visualization)
   */
  getJourneyPaths(steps: JourneyStepWithNotificationsDto[]): string[][]
}
