import { Inject, Injectable } from "@nestjs/common"
import { JourneyStepType } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { JourneyStepWithNotificationsDto } from "../../dtos/journey-step.dto"
import {
  BranchReason,
  BranchResolutionResult,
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
  constructor(
    @Inject(getLoggerToken(BranchingResolverService.name))
    private readonly logger: CrocovaLogger
  ) {}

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
