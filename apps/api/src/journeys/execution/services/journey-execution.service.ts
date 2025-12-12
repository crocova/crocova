import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common"
import { EventEmitter2 } from "@nestjs/event-emitter"
import { JourneyExecutionStatus, JourneyStepType } from "@prisma/client"

import { ApplicationsService } from "../../../applications/services/applications.service"
import {
  JourneyExecutionDto,
  JourneyExecutionWithDetailsDto,
} from "../../dtos/journey-execution.dto"
import { JourneyStepWithNotificationsDto } from "../../dtos/journey-step.dto"
import {
  CreateExecutionData,
  JourneyExecutionsRepository,
} from "../../repositories/journey-executions.repository"
import { JourneysRepository } from "../../repositories/journeys.repository"
import { StepExecutionsRepository } from "../../repositories/step-executions.repository"
import { JourneyEventsService } from "../../services/journey-events.service"
import {
  JourneyExecutionCancelledEvent,
  JourneyExecutionCompletedEvent,
  JourneyExecutionFailedEvent,
  JourneyExecutionPausedEvent,
  JourneyExecutionResumedEvent,
  JourneyExecutionStartedEvent,
} from "../events"
import {
  BranchReason,
  StepErrorCode,
  StepExecutionContext,
  StepExecutionResult,
} from "../interfaces"
import { BranchingResolverService } from "./branching-resolver.service"
import { ExecutionContextService } from "./execution-context.service"
import { StepExecutionService } from "./step-execution.service"

export interface StartExecutionOptions {
  journeyId: string
  applicationId: string
  organizationId: string
  triggeredById?: string
  triggerData?: Record<string, unknown>
}

/**
 * Service for orchestrating journey execution
 * Manages the full execution lifecycle: start, pause, resume, cancel
 *
 * Follows Single Responsibility Principle - only handles journey-level orchestration
 */
@Injectable()
export class JourneyExecutionService {
  private readonly logger = new Logger(JourneyExecutionService.name)

  constructor(
    private readonly journeysRepository: JourneysRepository,
    private readonly executionsRepository: JourneyExecutionsRepository,
    private readonly stepExecutionsRepository: StepExecutionsRepository,
    private readonly stepExecutionService: StepExecutionService,
    private readonly branchingResolver: BranchingResolverService,
    private readonly contextService: ExecutionContextService,
    private readonly eventsService: JourneyEventsService,
    private readonly eventEmitter: EventEmitter2,
    @Inject(forwardRef(() => ApplicationsService))
    private readonly applicationsService: ApplicationsService
  ) {}

  /**
   * Start a new journey execution
   */
  async startExecution(options: StartExecutionOptions): Promise<JourneyExecutionDto> {
    // Get journey with steps
    const journey = await this.journeysRepository.findById(options.journeyId)
    if (!journey) {
      throw new NotFoundException(`Journey not found: ${options.journeyId}`)
    }

    this.logger.log(
      `Starting journey "${journey.name}" for application ${options.applicationId.slice(0, 8)}...`,
      {
        journeyId: journey.id.slice(0, 8),
        stepCount: journey.steps?.length ?? 0,
      }
    )

    // Check for existing active execution
    const hasActive = await this.executionsRepository.hasActiveExecution(
      options.journeyId,
      options.applicationId
    )
    if (hasActive) {
      throw new ConflictException(
        `An active execution already exists for journey ${options.journeyId} and application ${options.applicationId}`
      )
    }

    // Create execution record
    const createData: CreateExecutionData = {
      journeyId: options.journeyId,
      applicationId: options.applicationId,
      organizationId: options.organizationId,
      journeyVersion: journey.version,
      triggeredById: options.triggeredById,
      context: {},
    }

    const execution = await this.executionsRepository.create(createData)

    // Fetch actual application data
    const application = await this.applicationsService.findById(
      options.applicationId,
      options.organizationId
    )

    // Build application data for context
    const applicationData = {
      id: application.id,
      applicantId: application.applicantId,
      jobPostingId: application.jobPostingId,
      organizationId: application.organizationId,
      status: application.status,
      resumeUrl: application.resumeUrl,
      formResponses: application.evaluationData || {},
      // Include applicant info for step executors
      applicantName: application.applicant
        ? `${application.applicant.firstName} ${application.applicant.lastName}`
        : undefined,
      applicantEmail: application.applicant?.email,
    }

    const initialContext = this.contextService.createInitialContext(
      options.triggerData || {},
      applicationData
    )

    // Update execution with context
    await this.executionsRepository.updateContext(execution.id, initialContext)

    // Emit execution started event
    this.eventEmitter.emit(
      JourneyExecutionStartedEvent.eventName,
      new JourneyExecutionStartedEvent(
        execution.id,
        options.journeyId,
        options.applicationId,
        options.organizationId,
        options.triggeredById
      )
    )

    // Log to audit trail
    await this.eventsService.logExecutionStarted(
      options.journeyId,
      execution.id,
      options.organizationId,
      options.triggeredById
    )

    // Start processing steps (async, don't await) - now using iterative approach
    this.processAllSteps(execution.id, journey.steps, initialContext).catch((error) => {
      this.logger.error("Error processing journey steps", {
        executionId: execution.id,
        error: error instanceof Error ? error.message : String(error),
      })
    })

    return execution
  }

  /**
   * Process all steps in the journey using iteration (not recursion)
   * This prevents stack overflow for journeys with many steps
   */
  private async processAllSteps(
    executionId: string,
    steps: JourneyStepWithNotificationsDto[],
    initialContext: Record<string, unknown>,
    startFromStepId: string | null = null
  ): Promise<void> {
    let previousStepId = startFromStepId
    let context = initialContext

    while (true) {
      // 1. Check execution exists and is in valid state
      const execution = await this.executionsRepository.findById(executionId)
      if (!execution) {
        this.logger.error("Execution not found", { executionId })
        break
      }

      if (
        execution.status !== JourneyExecutionStatus.PENDING &&
        execution.status !== JourneyExecutionStatus.RUNNING
      ) {
        this.logger.log("Execution not in runnable state, stopping", {
          executionId,
          status: execution.status,
        })
        break
      }

      // 2. Update PENDING → RUNNING on first iteration
      if (execution.status === JourneyExecutionStatus.PENDING) {
        await this.executionsRepository.updateStatus(executionId, JourneyExecutionStatus.RUNNING, {
          startedAt: new Date(),
        })
      }

      // 3. Find next step
      let nextStep: JourneyStepWithNotificationsDto | null = null

      if (previousStepId === null) {
        // First step - get by orderIndex
        const sortedSteps = steps
          .filter((s) => s.isEnabled)
          .sort((a, b) => a.orderIndex.localeCompare(b.orderIndex))
        nextStep = sortedSteps[0] || null
      } else {
        // Get previous step and its result
        const previousStep = steps.find((s) => s.id === previousStepId)
        if (!previousStep) {
          await this.failExecution(
            executionId,
            `Previous step not found: ${previousStepId}`,
            "STEP_NOT_FOUND"
          )
          break
        }

        // Get the step execution result
        const stepExecution = await this.stepExecutionsRepository.findByExecutionAndStep(
          executionId,
          previousStepId
        )

        const stepResult: StepExecutionResult = stepExecution?.output
          ? {
              success: stepExecution.status === "COMPLETED",
              output: stepExecution.output as Record<string, unknown>,
              error: stepExecution.error
                ? {
                    code: (stepExecution.errorCode as StepErrorCode) || StepErrorCode.UNKNOWN_ERROR,
                    message: stepExecution.error,
                    retryable: false,
                  }
                : undefined,
            }
          : {
              success: stepExecution?.status === "COMPLETED",
              output: {},
            }

        // Resolve next step using branching logic
        const branchResult = this.branchingResolver.resolveNextStep(previousStep, steps, stepResult)

        this.logger.log("Branch resolution", {
          executionId,
          previousStepId,
          reason: branchResult.reason,
          nextStepId: branchResult.nextStep?.id,
        })

        if (branchResult.reason === BranchReason.END_OF_JOURNEY && !stepResult.success) {
          await this.failExecution(
            executionId,
            stepResult.error?.message || "Step failed without failure branch",
            stepResult.error?.code || "STEP_FAILED"
          )
          break
        }

        nextStep = branchResult.nextStep
      }

      // 4. No more steps → complete
      if (!nextStep) {
        await this.completeExecution(executionId, context)
        break
      }

      // 5. Update current step with checkpoint (for crash recovery)
      const checkpointBeforeExecution = {
        ...context,
        _checkpoint: {
          stepId: nextStep.id,
          timestamp: new Date().toISOString(),
          status: "EXECUTING" as const,
        },
      }
      await this.executionsRepository.update(executionId, {
        currentStepId: nextStep.id,
        context: checkpointBeforeExecution,
      })

      // 6. Create step execution and execute
      const stepInput = this.contextService.getStepInput(context, previousStepId)
      const stepExecution = await this.stepExecutionsRepository.create({
        executionId,
        stepId: nextStep.id,
        input: stepInput,
      })

      const stepContext: StepExecutionContext = {
        stepExecutionId: stepExecution.id,
        executionId,
        step: {
          id: nextStep.id,
          type: nextStep.type as JourneyStepType,
          name: nextStep.name,
          config: nextStep.config as Record<string, unknown>,
          timeoutSeconds: nextStep.timeoutSeconds,
          maxRetries: nextStep.maxRetries,
          retryDelayMs: nextStep.retryDelayMs,
        },
        input: stepInput,
        journeyContext: context,
        application: (context.application as StepExecutionContext["application"]) || {
          id: execution.applicationId,
          applicantId: "",
          jobPostingId: "",
          organizationId: execution.organizationId,
          status: "PENDING",
          formResponses: {},
        },
        retryAttempt: 0,
      }

      const stepExecutionWithDetails = await this.stepExecutionsRepository.findByIdWithDetails(
        stepExecution.id
      )

      if (!stepExecutionWithDetails) {
        await this.failExecution(executionId, "Failed to create step execution", "INTERNAL_ERROR")
        break
      }

      const result = await this.stepExecutionService.executeStep(
        stepExecutionWithDetails,
        stepContext
      )

      // 7. Handle async step → pause execution
      if (result.isAsync) {
        this.logger.log("Step is async, waiting for callback", {
          executionId,
          stepId: nextStep.id,
          callbackId: result.callbackId,
        })
        break
      }

      // 8. Handle retry scheduled → exit loop (retry will restart)
      if (result.error?.details?.willRetry) {
        this.logger.log("Retry scheduled, exiting loop", {
          executionId,
          stepId: nextStep.id,
          delayMs: result.error.details.retryDelayMs,
        })
        break
      }

      // 9. Handle failure without retry
      if (!result.success) {
        const failedStep = steps.find((s) => s.id === nextStep!.id)
        if (failedStep?.onFailureStepId) {
          // Has failure branch - continue loop to process failure branch
          this.logger.log("Step failed, following failure branch", {
            executionId,
            stepId: nextStep.id,
            onFailureStepId: failedStep.onFailureStepId,
          })
          previousStepId = nextStep.id
          continue
        }
        // No failure branch - fail the execution
        await this.failExecution(
          executionId,
          result.error?.message || "Step failed",
          result.error?.code || "STEP_FAILED"
        )
        break
      }

      // 10. Success → update context with checkpoint and continue to next step
      context = this.contextService.mergeStepOutput(
        context,
        nextStep.id,
        nextStep.name,
        result.output
      )
      const checkpointAfterSuccess = {
        ...context,
        _checkpoint: {
          stepId: nextStep.id,
          timestamp: new Date().toISOString(),
          status: "COMPLETED" as const,
        },
      }
      await this.executionsRepository.updateContext(executionId, checkpointAfterSuccess)
      previousStepId = nextStep.id
    }
  }

  /**
   * Process the next step in the journey (LEGACY - kept for compatibility)
   * @deprecated Use processAllSteps instead - this method uses recursion which can cause stack overflow
   */
  private async processNextStep(
    executionId: string,
    steps: JourneyStepWithNotificationsDto[],
    previousStepId: string | null,
    context: Record<string, unknown>
  ): Promise<void> {
    // Get current execution status
    const execution = await this.executionsRepository.findById(executionId)
    if (!execution) {
      this.logger.error("Execution not found", { executionId })
      return
    }

    // Check if execution should continue
    if (
      execution.status !== JourneyExecutionStatus.PENDING &&
      execution.status !== JourneyExecutionStatus.RUNNING
    ) {
      this.logger.log("Execution not in runnable state, stopping", {
        executionId,
        status: execution.status,
      })
      return
    }

    // Update status to RUNNING if PENDING
    if (execution.status === JourneyExecutionStatus.PENDING) {
      await this.executionsRepository.updateStatus(executionId, JourneyExecutionStatus.RUNNING, {
        startedAt: new Date(),
      })
    }

    // Determine next step
    let nextStep: JourneyStepWithNotificationsDto | null = null

    if (previousStepId === null) {
      // First step - get by orderIndex
      const sortedSteps = steps
        .filter((s) => s.isEnabled)
        .sort((a, b) => a.orderIndex.localeCompare(b.orderIndex))
      nextStep = sortedSteps[0] || null
    } else {
      // Get previous step and its result
      const previousStep = steps.find((s) => s.id === previousStepId)
      if (!previousStep) {
        await this.failExecution(
          executionId,
          `Previous step not found: ${previousStepId}`,
          "STEP_NOT_FOUND"
        )
        return
      }

      // Get the step execution result
      const stepExecution = await this.stepExecutionsRepository.findByExecutionAndStep(
        executionId,
        previousStepId
      )

      // Determine success based on step execution status
      const stepResult: StepExecutionResult = stepExecution?.output
        ? {
            success: stepExecution.status === "COMPLETED",
            output: stepExecution.output as Record<string, unknown>,
            error: stepExecution.error
              ? {
                  code: (stepExecution.errorCode as StepErrorCode) || StepErrorCode.UNKNOWN_ERROR,
                  message: stepExecution.error,
                  retryable: false,
                }
              : undefined,
          }
        : {
            success: stepExecution?.status === "COMPLETED",
            output: {},
          }

      // Resolve next step using branching logic
      const branchResult = this.branchingResolver.resolveNextStep(previousStep, steps, stepResult)

      this.logger.log("Branch resolution", {
        executionId,
        previousStepId,
        reason: branchResult.reason,
        nextStepId: branchResult.nextStep?.id,
      })

      if (branchResult.reason === BranchReason.END_OF_JOURNEY) {
        // If previous step failed without a failure branch, fail the execution
        if (!stepResult.success) {
          await this.failExecution(
            executionId,
            stepResult.error?.message || "Step failed without failure branch",
            stepResult.error?.code || "STEP_FAILED"
          )
          return
        }
      }

      nextStep = branchResult.nextStep
    }

    // No more steps - complete the journey
    if (!nextStep) {
      await this.completeExecution(executionId, context)
      return
    }

    // Update current step
    await this.executionsRepository.update(executionId, { currentStepId: nextStep.id })

    // Create step execution record
    const stepInput = this.contextService.getStepInput(context, previousStepId)
    const stepExecution = await this.stepExecutionsRepository.create({
      executionId,
      stepId: nextStep.id,
      input: stepInput,
    })

    // Build step execution context (application data is in context.application)
    const stepContext: StepExecutionContext = {
      stepExecutionId: stepExecution.id,
      executionId,
      step: {
        id: nextStep.id,
        type: nextStep.type as JourneyStepType,
        name: nextStep.name,
        config: nextStep.config as Record<string, unknown>,
        timeoutSeconds: nextStep.timeoutSeconds,
        maxRetries: nextStep.maxRetries,
        retryDelayMs: nextStep.retryDelayMs,
      },
      input: stepInput,
      journeyContext: context,
      application: (context.application as StepExecutionContext["application"]) || {
        id: execution.applicationId,
        applicantId: "",
        jobPostingId: "",
        organizationId: execution.organizationId,
        status: "PENDING",
        formResponses: {},
      },
      retryAttempt: 0,
    }

    // Get step execution with details for the executor
    const stepExecutionWithDetails = await this.stepExecutionsRepository.findByIdWithDetails(
      stepExecution.id
    )

    if (!stepExecutionWithDetails) {
      await this.failExecution(executionId, "Failed to create step execution", "INTERNAL_ERROR")
      return
    }

    // Execute the step
    const result = await this.stepExecutionService.executeStep(
      stepExecutionWithDetails,
      stepContext
    )

    // Handle retry if needed
    if (!result.success && result.error?.details?.willRetry) {
      const delayMs = (result.error.details.retryDelayMs as number) || 1000
      const nextRetryAttempt = (result.error.details.nextRetryAttempt as number) || 1

      this.logger.log("Scheduling step retry", {
        executionId,
        stepId: nextStep.id,
        delayMs,
        retryAttempt: nextRetryAttempt,
      })

      // Wait for retry delay
      await new Promise((resolve) => setTimeout(resolve, delayMs))

      // Retry the step with updated context
      stepContext.retryAttempt = nextRetryAttempt

      const retryStepExecution = await this.stepExecutionsRepository.findByIdWithDetails(
        stepExecution.id
      )

      if (retryStepExecution) {
        const retryResult = await this.stepExecutionService.executeStep(
          retryStepExecution,
          stepContext
        )

        if (!retryResult.success) {
          // Retry also failed - continue with failure handling
          await this.processStepFailure(executionId, nextStep.id, steps, retryResult, context)
          return
        }

        // Retry succeeded - merge output and continue
        const updatedContext = this.contextService.mergeStepOutput(
          context,
          nextStep.id,
          nextStep.name,
          retryResult.output
        )
        await this.executionsRepository.updateContext(executionId, updatedContext)
        await this.processNextStep(executionId, steps, nextStep.id, updatedContext)
        return
      }
    }

    // Handle async steps
    if (result.isAsync) {
      this.logger.log("Step is async, waiting for callback", {
        executionId,
        stepId: nextStep.id,
        callbackId: result.callbackId,
      })
      // Execution pauses here until callback is received
      return
    }

    // Handle step failure
    if (!result.success) {
      await this.processStepFailure(executionId, nextStep.id, steps, result, context)
      return
    }

    // Step succeeded - merge output into context and continue
    const updatedContext = this.contextService.mergeStepOutput(
      context,
      nextStep.id,
      nextStep.name,
      result.output
    )

    await this.executionsRepository.updateContext(executionId, updatedContext)

    // Process next step
    await this.processNextStep(executionId, steps, nextStep.id, updatedContext)
  }

  /**
   * Handle step failure - check for failure branch or fail execution
   */
  private async processStepFailure(
    executionId: string,
    stepId: string,
    steps: JourneyStepWithNotificationsDto[],
    result: StepExecutionResult,
    context: Record<string, unknown>
  ): Promise<void> {
    const failedStep = steps.find((s) => s.id === stepId)

    if (failedStep?.onFailureStepId) {
      // Has failure branch - continue to failure step
      this.logger.log("Step failed, following failure branch", {
        executionId,
        stepId,
        onFailureStepId: failedStep.onFailureStepId,
      })

      await this.processNextStep(executionId, steps, stepId, context)
    } else {
      // No failure branch - fail the execution
      await this.failExecution(
        executionId,
        result.error?.message || "Step failed",
        result.error?.code || "STEP_FAILED"
      )
    }
  }

  /**
   * Complete a journey execution
   */
  private async completeExecution(
    executionId: string,
    finalContext: Record<string, unknown>
  ): Promise<void> {
    this.logger.log(`Journey execution completed: ${executionId.slice(0, 8)}...`)

    const execution = await this.executionsRepository.findById(executionId)
    if (!execution) return

    await this.executionsRepository.updateStatus(executionId, JourneyExecutionStatus.COMPLETED, {
      completedAt: new Date(),
    })

    // Emit completion event
    this.eventEmitter.emit(
      JourneyExecutionCompletedEvent.eventName,
      new JourneyExecutionCompletedEvent(
        executionId,
        execution.journeyId,
        execution.applicationId,
        execution.organizationId,
        finalContext
      )
    )

    // Log to audit trail
    await this.eventsService.logExecutionCompleted(
      execution.journeyId,
      executionId,
      execution.organizationId
    )
  }

  /**
   * Fail a journey execution
   */
  private async failExecution(
    executionId: string,
    error: string,
    errorCode: string
  ): Promise<void> {
    this.logger.error(`Journey execution failed: ${executionId.slice(0, 8)}... - ${error}`, {
      errorCode,
    })

    const execution = await this.executionsRepository.findById(executionId)
    if (!execution) return

    await this.executionsRepository.updateStatus(executionId, JourneyExecutionStatus.FAILED, {
      completedAt: new Date(),
      error,
      errorCode,
    })

    // Emit failure event
    this.eventEmitter.emit(
      JourneyExecutionFailedEvent.eventName,
      new JourneyExecutionFailedEvent(
        executionId,
        execution.journeyId,
        execution.applicationId,
        execution.organizationId,
        error,
        errorCode,
        execution.currentStepId || undefined
      )
    )

    // Log to audit trail
    await this.eventsService.logExecutionFailed(
      execution.journeyId,
      executionId,
      execution.organizationId,
      error,
      errorCode
    )
  }

  /**
   * Pause a running execution
   */
  async pauseExecution(executionId: string, pausedBy?: string): Promise<JourneyExecutionDto> {
    const execution = await this.executionsRepository.findById(executionId)
    if (!execution) {
      throw new NotFoundException(`Execution not found: ${executionId}`)
    }

    if (execution.status !== JourneyExecutionStatus.RUNNING) {
      throw new ConflictException(`Cannot pause execution with status: ${execution.status}`)
    }

    const updated = await this.executionsRepository.updateStatus(
      executionId,
      JourneyExecutionStatus.PAUSED
    )

    // Emit pause event
    this.eventEmitter.emit(
      JourneyExecutionPausedEvent.eventName,
      new JourneyExecutionPausedEvent(executionId, execution.journeyId, pausedBy)
    )

    return updated!
  }

  /**
   * Resume a paused execution
   */
  async resumeExecution(executionId: string, resumedBy?: string): Promise<JourneyExecutionDto> {
    const execution = await this.executionsRepository.findByIdWithDetails(executionId)
    if (!execution) {
      throw new NotFoundException(`Execution not found: ${executionId}`)
    }

    if (execution.status !== JourneyExecutionStatus.PAUSED) {
      throw new ConflictException(`Cannot resume execution with status: ${execution.status}`)
    }

    const updated = await this.executionsRepository.updateStatus(
      executionId,
      JourneyExecutionStatus.RUNNING
    )

    // Emit resume event
    this.eventEmitter.emit(
      JourneyExecutionResumedEvent.eventName,
      new JourneyExecutionResumedEvent(executionId, execution.journeyId, resumedBy)
    )

    // Get journey and continue processing using iterative approach
    const journey = await this.journeysRepository.findById(execution.journeyId)
    if (journey) {
      this.processAllSteps(
        executionId,
        journey.steps,
        execution.context,
        execution.currentStepId
      ).catch((error) => {
        this.logger.error("Error resuming journey steps", {
          executionId,
          error: error instanceof Error ? error.message : String(error),
        })
      })
    }

    return updated!
  }

  /**
   * Cancel an execution
   */
  async cancelExecution(
    executionId: string,
    reason?: string,
    cancelledBy?: string
  ): Promise<JourneyExecutionDto> {
    const execution = await this.executionsRepository.findById(executionId)
    if (!execution) {
      throw new NotFoundException(`Execution not found: ${executionId}`)
    }

    const nonCancellableStatuses: JourneyExecutionStatus[] = [
      JourneyExecutionStatus.COMPLETED,
      JourneyExecutionStatus.FAILED,
      JourneyExecutionStatus.CANCELLED,
    ]

    if (nonCancellableStatuses.includes(execution.status)) {
      throw new ConflictException(`Cannot cancel execution with status: ${execution.status}`)
    }

    const updated = await this.executionsRepository.updateStatus(
      executionId,
      JourneyExecutionStatus.CANCELLED,
      {
        completedAt: new Date(),
        error: reason || "Cancelled by user",
        errorCode: "CANCELLED",
      }
    )

    // Emit cancel event
    this.eventEmitter.emit(
      JourneyExecutionCancelledEvent.eventName,
      new JourneyExecutionCancelledEvent(executionId, execution.journeyId, reason, cancelledBy)
    )

    // Log to audit trail
    await this.eventsService.logExecutionCancelled(
      execution.journeyId,
      executionId,
      execution.organizationId,
      cancelledBy,
      reason
    )

    return updated!
  }

  /**
   * Get execution by ID
   */
  async getExecution(executionId: string): Promise<JourneyExecutionDto | null> {
    return this.executionsRepository.findById(executionId)
  }

  /**
   * Get execution with full details
   */
  async getExecutionWithDetails(
    executionId: string
  ): Promise<JourneyExecutionWithDetailsDto | null> {
    return this.executionsRepository.findByIdWithDetails(executionId)
  }

  /**
   * Get executions for an application
   */
  async getExecutionsByApplication(applicationId: string) {
    return this.executionsRepository.findByApplicationId(applicationId)
  }

  /**
   * Get executions for a journey
   */
  async getExecutionsByJourney(journeyId: string) {
    return this.executionsRepository.findByJourneyId(journeyId)
  }

  /**
   * Process the next step in a journey execution (public method for event listeners)
   * This is called after a step completes or fails to determine what happens next
   */
  async processNextStepPublic(executionId: string): Promise<void> {
    const execution = await this.executionsRepository.findByIdWithDetails(executionId)
    if (!execution) {
      this.logger.error("Execution not found for processNextStep", { executionId })
      return
    }

    const journey = await this.journeysRepository.findById(execution.journeyId)
    if (!journey) {
      this.logger.error("Journey not found for execution", {
        executionId,
        journeyId: execution.journeyId,
      })
      return
    }

    // Use iterative approach to prevent stack overflow
    await this.processAllSteps(
      executionId,
      journey.steps,
      execution.context,
      execution.currentStepId
    )
  }

  /**
   * Retry a failed step
   * Called by the StepProgressionListener after the retry delay
   */
  async retryStep(
    executionId: string,
    stepExecutionId: string,
    retryAttempt: number
  ): Promise<void> {
    this.logger.log("Retrying step execution", {
      executionId,
      stepExecutionId,
      retryAttempt,
    })

    const execution = await this.executionsRepository.findByIdWithDetails(executionId)
    if (!execution) {
      this.logger.error("Execution not found for retry", { executionId })
      return
    }

    // Check if execution is still in a retryable state
    if (
      execution.status !== JourneyExecutionStatus.RUNNING &&
      execution.status !== JourneyExecutionStatus.PENDING
    ) {
      this.logger.warn("Execution not in retryable state", {
        executionId,
        status: execution.status,
      })
      return
    }

    const stepExecution = await this.stepExecutionsRepository.findByIdWithDetails(stepExecutionId)
    if (!stepExecution) {
      this.logger.error("Step execution not found for retry", { stepExecutionId })
      return
    }

    const journey = await this.journeysRepository.findById(execution.journeyId)
    if (!journey) {
      this.logger.error("Journey not found for retry", { journeyId: execution.journeyId })
      return
    }

    const step = journey.steps.find((s) => s.id === stepExecution.stepId)
    if (!step) {
      this.logger.error("Step not found for retry", { stepId: stepExecution.stepId })
      return
    }

    // Build step execution context with updated retry count
    const stepContext: StepExecutionContext = {
      stepExecutionId,
      executionId,
      step: {
        id: step.id,
        type: step.type as JourneyStepType,
        name: step.name,
        config: step.config as Record<string, unknown>,
        timeoutSeconds: step.timeoutSeconds,
        maxRetries: step.maxRetries,
        retryDelayMs: step.retryDelayMs,
      },
      input: (stepExecution.input as Record<string, unknown>) || {},
      journeyContext: execution.context,
      application: (execution.context.application as StepExecutionContext["application"]) || {
        id: execution.applicationId,
        applicantId: "",
        jobPostingId: "",
        organizationId: execution.organizationId,
        status: "PENDING",
        formResponses: {},
      },
      retryAttempt,
    }

    // Re-execute the step
    const result = await this.stepExecutionService.executeStep(stepExecution, stepContext)

    // Handle result
    if (result.success) {
      // Update context and continue to next step using iterative approach
      const updatedContext = this.contextService.mergeStepOutput(
        execution.context,
        step.id,
        step.name,
        result.output
      )
      await this.executionsRepository.updateContext(executionId, updatedContext)
      // Continue from this step (will find the next step via branching logic)
      await this.processAllSteps(executionId, journey.steps, updatedContext, step.id)
    } else if (!result.error?.details?.willRetry) {
      // No more retries - check for failure branch or fail execution
      if (step.onFailureStepId) {
        // Has failure branch - continue processing from this step
        this.logger.log("Retry failed, following failure branch", {
          executionId,
          stepId: step.id,
          onFailureStepId: step.onFailureStepId,
        })
        await this.processAllSteps(executionId, journey.steps, execution.context, step.id)
      } else {
        // No failure branch - fail the execution
        await this.failExecution(
          executionId,
          result.error?.message || "Step failed after retries",
          result.error?.code || "STEP_FAILED"
        )
      }
    }
    // If willRetry is still true, another retry will be scheduled by the listener
  }

  /**
   * Recover orphaned executions after server restart
   * This should be called during module initialization to resume
   * any executions that were interrupted by a server crash/restart
   */
  async recoverOrphanedExecutions(): Promise<void> {
    this.logger.log("Starting orphan execution recovery...")

    const orphanedStatuses = [JourneyExecutionStatus.RUNNING, JourneyExecutionStatus.PENDING]
    const orphaned = await this.executionsRepository.findByStatus(orphanedStatuses)

    if (orphaned.length === 0) {
      this.logger.log("No orphaned executions found")
      return
    }

    this.logger.warn(`Found ${orphaned.length} orphaned executions to recover`, {
      executionIds: orphaned.map((e) => e.id),
    })

    for (const execution of orphaned) {
      try {
        const fullExecution = await this.executionsRepository.findByIdWithDetails(execution.id)
        if (!fullExecution) {
          this.logger.warn(`Execution ${execution.id} not found during recovery, skipping`)
          continue
        }

        // Check checkpoint status
        const checkpoint = (fullExecution.context as Record<string, unknown>)?._checkpoint as
          | { stepId: string; status: string; timestamp: string }
          | undefined

        if (checkpoint?.status === "EXECUTING") {
          // Step was interrupted mid-execution - log warning
          this.logger.warn(
            `Execution ${execution.id} was interrupted during step ${checkpoint.stepId}`,
            {
              stepId: checkpoint.stepId,
              interruptedAt: checkpoint.timestamp,
            }
          )
        }

        // Get journey to resume
        const journey = await this.journeysRepository.findById(fullExecution.journeyId)
        if (!journey) {
          this.logger.error(`Journey ${fullExecution.journeyId} not found for orphaned execution`, {
            executionId: execution.id,
          })
          await this.failExecution(
            execution.id,
            "Journey not found during recovery",
            "JOURNEY_NOT_FOUND"
          )
          continue
        }

        this.logger.log(`Resuming orphaned execution ${execution.id}`, {
          journeyId: fullExecution.journeyId,
          currentStepId: fullExecution.currentStepId,
          checkpointStatus: checkpoint?.status,
        })

        // Resume from last known state
        // Use the currentStepId if checkpoint shows EXECUTING (to retry that step)
        // or null if no checkpoint/COMPLETED (to find next step from branching)
        const startFromStepId =
          checkpoint?.status === "COMPLETED" ? checkpoint.stepId : fullExecution.currentStepId

        this.processAllSteps(
          execution.id,
          journey.steps,
          fullExecution.context,
          startFromStepId
        ).catch((err) => {
          this.logger.error("Recovery failed for execution", {
            executionId: execution.id,
            error: err instanceof Error ? err.message : String(err),
          })
        })
      } catch (error) {
        this.logger.error(`Failed to recover execution ${execution.id}`, {
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }

    this.logger.log(`Orphan recovery initiated for ${orphaned.length} executions`)
  }
}
