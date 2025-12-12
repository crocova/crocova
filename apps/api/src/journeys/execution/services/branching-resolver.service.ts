import { Injectable, Logger } from "@nestjs/common"
import { JourneyStepType } from "@prisma/client"

import { JourneyStepWithNotificationsDto } from "../../dtos/journey-step.dto"
import {
  BranchReason,
  BranchResolutionResult,
  DAGValidationError,
  DAGValidationResult,
  IBranchingResolver,
  StepExecutionResult,
} from "../interfaces"

/**
 * Service for resolving branching logic in journey execution
 * Determines next step based on current step result and journey definition
 *
 * Follows Single Responsibility Principle - only handles branching decisions
 */
@Injectable()
export class BranchingResolverService implements IBranchingResolver {
  private readonly logger = new Logger(BranchingResolverService.name)

  /**
   * Determine the next step based on current step result and journey definition
   *
   * Priority order:
   * 1. END step type → complete journey
   * 2. Failure + onFailureStepId → branch to failure step
   * 3. Failure without branch → execution fails (return null)
   * 4. Success + nextStepId → branch to success step
   * 5. Linear flow by orderIndex
   * 6. No more steps → complete journey
   */
  resolveNextStep(
    currentStep: JourneyStepWithNotificationsDto,
    allSteps: JourneyStepWithNotificationsDto[],
    stepResult: StepExecutionResult
  ): BranchResolutionResult {
    this.logger.debug(`Resolving next step after ${currentStep.name}`, {
      stepId: currentStep.id,
      success: stepResult.success,
      hasNextStepId: !!currentStep.nextStepId,
      hasOnFailureStepId: !!currentStep.onFailureStepId,
    })

    // 1. Handle END step type - journey completes
    if (currentStep.type === JourneyStepType.END) {
      this.logger.debug("Current step is END, journey complete")
      return {
        nextStep: null,
        reason: BranchReason.END_OF_JOURNEY,
      }
    }

    // 2. Handle FAILURE case
    if (!stepResult.success) {
      return this.resolveFailureBranch(currentStep, allSteps)
    }

    // 3-5. Handle SUCCESS case
    return this.resolveSuccessBranch(currentStep, allSteps)
  }

  /**
   * Resolve branching for a failed step
   */
  private resolveFailureBranch(
    currentStep: JourneyStepWithNotificationsDto,
    allSteps: JourneyStepWithNotificationsDto[]
  ): BranchResolutionResult {
    // Check for explicit failure branch
    if (currentStep.onFailureStepId) {
      const failureStep = this.findStepById(allSteps, currentStep.onFailureStepId)

      if (failureStep && failureStep.isEnabled) {
        this.logger.debug(`Branching to failure step: ${failureStep.name}`)
        return {
          nextStep: failureStep,
          reason: BranchReason.FAILURE_BRANCH,
        }
      }

      this.logger.warn(`Failure step ${currentStep.onFailureStepId} not found or disabled`)
    }

    // No failure branch - execution should fail
    this.logger.debug("No failure branch defined, execution will fail")
    return {
      nextStep: null,
      reason: BranchReason.FAILURE_BRANCH,
    }
  }

  /**
   * Resolve branching for a successful step
   */
  private resolveSuccessBranch(
    currentStep: JourneyStepWithNotificationsDto,
    allSteps: JourneyStepWithNotificationsDto[]
  ): BranchResolutionResult {
    // Check for explicit success branch
    if (currentStep.nextStepId) {
      const successStep = this.findStepById(allSteps, currentStep.nextStepId)

      if (successStep && successStep.isEnabled) {
        // Calculate skipped steps
        const skippedStepIds = this.findSkippedSteps(currentStep, successStep, allSteps)

        this.logger.debug(`Branching to success step: ${successStep.name}`, {
          skippedCount: skippedStepIds.length,
        })

        return {
          nextStep: successStep,
          reason: BranchReason.SUCCESS_BRANCH,
          skippedStepIds: skippedStepIds.length > 0 ? skippedStepIds : undefined,
        }
      }

      this.logger.warn(`Success step ${currentStep.nextStepId} not found or disabled`)
    }

    // Default: Linear flow by orderIndex
    return this.resolveLinearFlow(currentStep, allSteps)
  }

  /**
   * Resolve linear flow - find next step by orderIndex
   */
  private resolveLinearFlow(
    currentStep: JourneyStepWithNotificationsDto,
    allSteps: JourneyStepWithNotificationsDto[]
  ): BranchResolutionResult {
    const sortedSteps = this.getSortedEnabledSteps(allSteps)
    const currentIndex = sortedSteps.findIndex((s) => s.id === currentStep.id)
    const nextIndex = currentIndex + 1

    if (nextIndex < sortedSteps.length) {
      const nextStep = sortedSteps[nextIndex]
      this.logger.debug(`Linear flow to next step: ${nextStep.name}`)
      return {
        nextStep,
        reason: BranchReason.LINEAR_FLOW,
      }
    }

    // No more steps - journey completes
    this.logger.debug("No more steps, journey complete")
    return {
      nextStep: null,
      reason: BranchReason.END_OF_JOURNEY,
    }
  }

  /**
   * Validate journey DAG for cycles and unreachable steps
   * Should be called before activating a journey
   */
  validateDAG(steps: JourneyStepWithNotificationsDto[]): DAGValidationResult {
    const errors: DAGValidationError[] = []
    const stepMap = new Map(steps.map((s) => [s.id, s]))

    // Check for missing references
    for (const step of steps) {
      if (step.nextStepId && !stepMap.has(step.nextStepId)) {
        errors.push({
          type: "MISSING_REFERENCE",
          message: `Step "${step.name}" references non-existent nextStepId: ${step.nextStepId}`,
          affectedStepIds: [step.id],
        })
      }

      if (step.onFailureStepId && !stepMap.has(step.onFailureStepId)) {
        errors.push({
          type: "MISSING_REFERENCE",
          message: `Step "${step.name}" references non-existent onFailureStepId: ${step.onFailureStepId}`,
          affectedStepIds: [step.id],
        })
      }
    }

    // Check for cycles using DFS with coloring
    const cycleErrors = this.detectCycles(steps, stepMap)
    errors.push(...cycleErrors)

    // Check for unreachable steps
    const unreachableErrors = this.findUnreachableSteps(steps, stepMap)
    errors.push(...unreachableErrors)

    return {
      valid: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined,
    }
  }

  /**
   * Get all possible paths through the journey (for visualization)
   */
  getJourneyPaths(steps: JourneyStepWithNotificationsDto[]): string[][] {
    if (steps.length === 0) return []

    const sortedSteps = this.getSortedEnabledSteps(steps)
    if (sortedSteps.length === 0) return []

    const stepMap = new Map(steps.map((s) => [s.id, s]))
    const paths: string[][] = []
    const visited = new Set<string>()

    const dfs = (stepId: string, currentPath: string[]) => {
      if (visited.has(stepId)) {
        // Cycle detected, stop this path
        paths.push([...currentPath, `(cycle: ${stepId})`])
        return
      }

      const step = stepMap.get(stepId)
      if (!step) return

      currentPath.push(stepId)
      visited.add(stepId)

      // END step - complete path
      if (step.type === JourneyStepType.END) {
        paths.push([...currentPath])
        visited.delete(stepId)
        return
      }

      // Follow success branch
      if (step.nextStepId) {
        dfs(step.nextStepId, [...currentPath])
      } else {
        // Follow linear flow
        const sortedIndex = sortedSteps.findIndex((s) => s.id === stepId)
        if (sortedIndex < sortedSteps.length - 1) {
          dfs(sortedSteps[sortedIndex + 1].id, [...currentPath])
        } else {
          // End of journey
          paths.push([...currentPath])
        }
      }

      // Follow failure branch (separate path)
      if (step.onFailureStepId) {
        dfs(step.onFailureStepId, [...currentPath, "(failure)"])
      }

      visited.delete(stepId)
    }

    dfs(sortedSteps[0].id, [])
    return paths
  }

  /**
   * Detect cycles in the step graph using DFS with coloring
   */
  private detectCycles(
    steps: JourneyStepWithNotificationsDto[],
    stepMap: Map<string, JourneyStepWithNotificationsDto>
  ): DAGValidationError[] {
    const errors: DAGValidationError[] = []

    // Color states: 0 = white (unvisited), 1 = gray (in progress), 2 = black (done)
    const colors = new Map<string, number>()
    steps.forEach((s) => colors.set(s.id, 0))

    const detectCycleFromStep = (stepId: string, path: string[]): boolean => {
      const color = colors.get(stepId)

      if (color === 1) {
        // Found cycle
        errors.push({
          type: "CYCLE_DETECTED",
          message: `Cycle detected in journey: ${path.join(" -> ")} -> ${stepId}`,
          affectedStepIds: [...path, stepId],
        })
        return true
      }

      if (color === 2) return false // Already processed

      colors.set(stepId, 1) // Mark as in progress

      const step = stepMap.get(stepId)
      if (!step) return false

      // Check nextStepId
      if (step.nextStepId && stepMap.has(step.nextStepId)) {
        detectCycleFromStep(step.nextStepId, [...path, stepId])
      }

      // Check onFailureStepId
      if (step.onFailureStepId && stepMap.has(step.onFailureStepId)) {
        detectCycleFromStep(step.onFailureStepId, [...path, stepId])
      }

      colors.set(stepId, 2) // Mark as done
      return false
    }

    // Run cycle detection from each unvisited step
    for (const step of steps) {
      if (colors.get(step.id) === 0) {
        detectCycleFromStep(step.id, [])
      }
    }

    return errors
  }

  /**
   * Find steps that are not reachable from the first step
   */
  private findUnreachableSteps(
    steps: JourneyStepWithNotificationsDto[],
    stepMap: Map<string, JourneyStepWithNotificationsDto>
  ): DAGValidationError[] {
    const errors: DAGValidationError[] = []

    if (steps.length === 0) return errors

    const sortedSteps = this.getSortedEnabledSteps(steps)
    if (sortedSteps.length === 0) return errors

    const reachable = new Set<string>()

    const markReachable = (stepId: string) => {
      if (reachable.has(stepId)) return

      const step = stepMap.get(stepId)
      if (!step) return

      reachable.add(stepId)

      // Follow branches
      if (step.nextStepId) markReachable(step.nextStepId)
      if (step.onFailureStepId) markReachable(step.onFailureStepId)

      // Follow linear flow
      const sortedIndex = sortedSteps.findIndex((s) => s.id === stepId)
      if (sortedIndex < sortedSteps.length - 1) {
        markReachable(sortedSteps[sortedIndex + 1].id)
      }
    }

    // Start from first step
    markReachable(sortedSteps[0].id)

    // Find unreachable steps
    const unreachableSteps = steps.filter((s) => s.isEnabled && !reachable.has(s.id))

    if (unreachableSteps.length > 0) {
      errors.push({
        type: "UNREACHABLE_STEP",
        message: `${unreachableSteps.length} step(s) are not reachable from the first step`,
        affectedStepIds: unreachableSteps.map((s) => s.id),
      })
    }

    return errors
  }

  /**
   * Find step by ID in the steps array
   */
  private findStepById(
    steps: JourneyStepWithNotificationsDto[],
    stepId: string
  ): JourneyStepWithNotificationsDto | undefined {
    return steps.find((s) => s.id === stepId)
  }

  /**
   * Get steps sorted by orderIndex, filtered to enabled only
   */
  private getSortedEnabledSteps(
    steps: JourneyStepWithNotificationsDto[]
  ): JourneyStepWithNotificationsDto[] {
    return [...steps]
      .filter((s) => s.isEnabled)
      .sort((a, b) => a.orderIndex.localeCompare(b.orderIndex))
  }

  /**
   * Find steps that would be skipped when branching from current to target step
   */
  private findSkippedSteps(
    currentStep: JourneyStepWithNotificationsDto,
    targetStep: JourneyStepWithNotificationsDto,
    allSteps: JourneyStepWithNotificationsDto[]
  ): string[] {
    const sortedSteps = this.getSortedEnabledSteps(allSteps)
    const currentIndex = sortedSteps.findIndex((s) => s.id === currentStep.id)
    const targetIndex = sortedSteps.findIndex((s) => s.id === targetStep.id)

    // If target is before current or same position, no steps are skipped
    if (targetIndex <= currentIndex + 1) {
      return []
    }

    // Steps between current and target are skipped
    return sortedSteps.slice(currentIndex + 1, targetIndex).map((s) => s.id)
  }
}
