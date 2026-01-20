import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { EventEmitter2 } from "@nestjs/event-emitter"
import { JourneyExecutionStatus, JourneyStepExecutionStatus, JourneyStepType } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import {
  ApproveExecutionDto,
  JourneyExecutionDto,
  JourneyExecutionsResponseDto,
  RejectExecutionDto,
} from "../../dtos/journey-execution.dto"
import { JourneyStepWithNotificationsDto } from "../../dtos/journey-step.dto"
import { ApprovalDecisionsRepository } from "../../repositories/approval-decisions.repository"
import {
  ApplicationForExecution,
  JourneyExecutionsRepository,
  OrphanedExecutionWithStepDetails,
} from "../../repositories/journey-executions.repository"
import { JourneysRepository } from "../../repositories/journeys.repository"
import { StepExecutionsRepository } from "../../repositories/step-executions.repository"
import {
  ExecuteApprovedStepEvent,
  ExecuteStepEvent,
  JourneyExecutionStartedEvent,
  JourneyStepCompletedEvent,
  JourneyStepFailedEvent,
  JourneyStepRetryingEvent,
} from "../events/journey-execution.events"
import { StepExecutionContext } from "../interfaces"
import { StepExecutionService } from "./step-execution.service"

export interface StartExecutionOptions {
  journeyId: string
  applicationId: string
  organizationId: string
  triggeredById?: string
}

/**
 * Service for orchestrating journey execution
 *
 * Single Responsibility:
 * - startExecution: Creates execution, emits event to execute first step
 * - executeStep: Executes a specific step (no progression logic)
 * - completeExecution/failExecution: Terminal state handlers
 * - retryStep: Re-executes a failed step
 *
 * Progression logic lives in StepProgressionListener
 */
@Injectable()
export class JourneyExecutionService {
  constructor(
    @Inject(getLoggerToken(JourneyExecutionService.name))
    private readonly logger: CrocovaLogger,
    private readonly eventEmitter: EventEmitter2,
    private readonly journeysRepository: JourneysRepository,
    private readonly journeyExecutionsRepository: JourneyExecutionsRepository,
    private readonly stepExecutionsRepository: StepExecutionsRepository,
    private readonly approvalDecisionsRepository: ApprovalDecisionsRepository,
    private readonly stepExecutionService: StepExecutionService
  ) {}

  /**
   * Start a new journey execution
   * Creates the execution and emits event to execute first step
   */
  async startExecution(options: StartExecutionOptions): Promise<JourneyExecutionDto> {
    const journey = await this.journeysRepository.findById(options.journeyId)
    if (!journey) {
      throw new NotFoundException(`Journey not found: ${options.journeyId}`)
    }

    this.logger.log(
      `Starting journey "${journey.name}" for application ${options.applicationId}...`,
      {
        journeyId: journey.id,
        stepCount: journey.steps?.length ?? 0,
      }
    )

    // Check for existing active execution
    const hasActive = await this.journeyExecutionsRepository.hasActiveExecution(
      options.journeyId,
      options.applicationId
    )
    if (hasActive) {
      throw new ConflictException(
        `An active execution already exists for journey ${options.journeyId} and application ${options.applicationId}`
      )
    }

    // Build initial context (application data is fetched via JOIN when needed)
    const context: Record<string, unknown> = {
      steps: {},
    }

    // Create execution with full context
    const execution = await this.journeyExecutionsRepository.create({
      journeyId: options.journeyId,
      applicationId: options.applicationId,
      organizationId: options.organizationId,
      triggeredById: options.triggeredById,
      context,
    })

    // Emit event for trigger notifications
    this.eventEmitter.emit(
      JourneyExecutionStartedEvent.eventName,
      new JourneyExecutionStartedEvent(execution.id, execution.journeyId, execution.applicationId)
    )

    // Find first step
    const firstStep = this.findFirstStep(journey.steps)
    if (!firstStep) {
      await this.failExecution(execution.id, "No enabled steps in journey", "NO_STEPS")
      return execution
    }

    // Check if first step requires manual approval
    const firstStepConfig = (firstStep.config as Record<string, unknown>) || {}
    const requiresApproval = firstStepConfig.requiresApproval === true

    if (requiresApproval) {
      // First step requires approval - create step execution in WAITING status
      // The step will NOT execute until manually approved via approveExecution()
      this.logger.log(
        `First step "${firstStep.name}" requires manual approval - waiting for approval`,
        { executionId: execution.id, stepId: firstStep.id }
      )
      await this.stepExecutionsRepository.create({
        executionId: execution.id,
        stepId: firstStep.id,
        status: JourneyStepExecutionStatus.WAITING,
      })
      // Update execution to point to the waiting step
      await this.journeyExecutionsRepository.update(execution.id, {
        currentStepId: firstStep.id,
        status: JourneyExecutionStatus.RUNNING,
      })
    } else {
      // No approval required - emit event to execute first step immediately
      this.eventEmitter.emit(
        ExecuteStepEvent.eventName,
        new ExecuteStepEvent(execution.id, firstStep.id, journey.steps, context)
      )
    }

    return execution
  }

  /**
   * Execute a specific step
   * Does ONE thing: executes the given step
   * Events emitted by StepExecutionService handle continuation
   */
  async executeStep(
    executionId: string,
    stepId: string,
    steps: JourneyStepWithNotificationsDto[],
    context: Record<string, unknown>
  ): Promise<void> {
    // 1. Validate execution state
    const execution = await this.journeyExecutionsRepository.findById(executionId)
    if (!execution) {
      this.logger.error("Execution not found", { executionId })
      return
    }

    if (
      execution.status !== JourneyExecutionStatus.PENDING &&
      execution.status !== JourneyExecutionStatus.RUNNING
    ) {
      this.logger.log("Execution not in runnable state", {
        executionId,
        status: execution.status,
      })
      return
    }

    // 2. Update PENDING → RUNNING on first step
    if (execution.status === JourneyExecutionStatus.PENDING) {
      await this.journeyExecutionsRepository.updateStatus(
        executionId,
        JourneyExecutionStatus.RUNNING,
        {
          startedAt: new Date(),
        }
      )
    }

    // 3. Find the step to execute
    const step = steps.find((s) => s.id === stepId)
    if (!step) {
      await this.failExecution(executionId, `Step not found: ${stepId}`, "STEP_NOT_FOUND")
      return
    }

    this.logger.log(`Executing step "${step.name}"`, {
      executionId,
      stepId,
      stepType: step.type,
    })

    // 4. Update checkpoint before execution
    const checkpointBeforeExecution = {
      ...context,
      _checkpoint: {
        stepId: step.id,
        timestamp: new Date().toISOString(),
        status: "EXECUTING" as const,
      },
    }
    await this.journeyExecutionsRepository.update(executionId, {
      currentStepId: step.id,
      context: checkpointBeforeExecution,
    })

    // 5. Create step execution record
    const stepExecution = await this.stepExecutionsRepository.create({
      executionId,
      stepId: step.id,
    })

    // 6. Fetch application data via JOIN
    const applicationContext = await this.getApplicationForExecution(executionId)
    if (!applicationContext) {
      await this.failExecution(executionId, "Application not found for execution", "INTERNAL_ERROR")
      return
    }

    // 7. Build step context
    const stepContext: StepExecutionContext = {
      stepExecutionId: stepExecution.id,
      executionId,
      journeyId: execution.journeyId,
      step: {
        id: step.id,
        type: step.type as JourneyStepType,
        name: step.name,
        config: step.config as Record<string, unknown>,
        timeoutSeconds: step.timeoutSeconds,
        maxRetries: step.maxRetries,
        retryDelayMs: step.retryDelayMs,
      },
      journeyContext: context,
      application: applicationContext,
      retryAttempt: 0,
    }

    const stepExecutionWithDetails = await this.stepExecutionsRepository.findByIdWithDetails(
      stepExecution.id
    )

    if (!stepExecutionWithDetails) {
      await this.failExecution(executionId, "Failed to create step execution", "INTERNAL_ERROR")
      return
    }

    // 7. Execute the step
    const result = await this.stepExecutionService.executeStep(
      stepExecutionWithDetails,
      stepContext
    )

    // 8. Handle async step
    if (result.isAsync) {
      this.logger.log("Step is async, waiting for callback", {
        executionId,
        stepId: step.id,
        callbackId: result.callbackId,
      })

      // Merge async step output into execution context so notifications can access it
      // (e.g., SCHEDULE_INTERVIEW outputs bookingUrl and interviewers for email template)
      // Use checkpointBeforeExecution instead of stale context to preserve checkpoint status
      if (result.output) {
        const updatedContext = this.mergeStepOutput(
          checkpointBeforeExecution,
          step.id,
          step.name,
          result.output
        )
        await this.journeyExecutionsRepository.updateContext(executionId, updatedContext)
      }
      return
    }

    // 9. Handle retry scheduled
    if (result.error?.details?.willRetry) {
      this.logger.log("Retry scheduled", {
        executionId,
        stepId: step.id,
        delayMs: result.error.details.retryDelayMs,
      })
      return
    }

    // 10. Handle failure (event listener will fail journey)
    if (!result.success) {
      this.logger.log("Step failed", { executionId, stepId: step.id })
      return
    }

    // 11. Success - update context with output
    const updatedContext = this.mergeStepOutput(context, step.id, step.name, result.output)
    const checkpointAfterSuccess = {
      ...updatedContext,
      _checkpoint: {
        stepId: step.id,
        timestamp: new Date().toISOString(),
        status: "COMPLETED" as const,
      },
    }
    await this.journeyExecutionsRepository.updateContext(executionId, checkpointAfterSuccess)
    // Event listener will determine and trigger next step
  }

  /**
   * Complete a journey execution
   */
  async completeExecution(executionId: string): Promise<void> {
    this.logger.log(`Journey completed: ${executionId.slice(0, 8)}...`)

    await this.journeyExecutionsRepository.updateStatus(
      executionId,
      JourneyExecutionStatus.COMPLETED,
      {
        completedAt: new Date(),
      }
    )
  }

  /**
   * Fail a journey execution
   */
  async failExecution(executionId: string, error: string, errorCode: string): Promise<void> {
    this.logger.error(`Journey failed: ${executionId.slice(0, 8)}... - ${error}`, { errorCode })

    await this.journeyExecutionsRepository.updateStatus(
      executionId,
      JourneyExecutionStatus.FAILED,
      {
        completedAt: new Date(),
        error,
        errorCode,
      }
    )
  }

  /**
   * Retry a failed step
   */
  async retryStep(
    executionId: string,
    stepExecutionId: string,
    retryAttempt: number
  ): Promise<void> {
    this.logger.log("Retrying step", { executionId, stepExecutionId, retryAttempt })

    const execution = await this.journeyExecutionsRepository.findByIdWithDetails(executionId)
    if (!execution) {
      this.logger.error("Execution not found for retry", { executionId })
      return
    }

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

    // Fetch application data via JOIN
    const applicationContext = await this.getApplicationForExecution(executionId)
    if (!applicationContext) {
      this.logger.error("Application not found for retry", { executionId })
      return
    }

    const stepContext: StepExecutionContext = {
      stepExecutionId,
      executionId,
      journeyId: execution.journeyId,
      step: {
        id: step.id,
        type: step.type as JourneyStepType,
        name: step.name,
        config: step.config as Record<string, unknown>,
        timeoutSeconds: step.timeoutSeconds,
        maxRetries: step.maxRetries,
        retryDelayMs: step.retryDelayMs,
      },
      journeyContext: execution.context,
      application: applicationContext,
      retryAttempt,
    }

    const result = await this.stepExecutionService.executeStep(stepExecution, stepContext)

    if (result.success) {
      const updatedContext = this.mergeStepOutput(
        execution.context,
        step.id,
        step.name,
        result.output
      )
      const checkpoint = {
        ...updatedContext,
        _checkpoint: {
          stepId: step.id,
          timestamp: new Date().toISOString(),
          status: "COMPLETED" as const,
        },
      }
      await this.journeyExecutionsRepository.updateContext(executionId, checkpoint)
    } else if (!result.error?.details?.willRetry) {
      this.logger.log("Retry exhausted", { executionId, stepId: step.id })
    }
  }

  // Constants for orphan recovery
  private readonly WAITING_STEP_TIMEOUT_MS = 72 * 60 * 60 * 1000 // 72 hours for human review
  private readonly RECOVERY_RETRY_DELAY_MS = 5000 // 5 seconds delay for retry recovery

  /**
   * Recover PENDING steps with retryCount > 0 (lost retry timers)
   * Returns count of retries rescheduled
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private recoverPendingRetries(execution: any): number {
    const pendingRetries = execution.stepExecutions.filter(
      (se: {
        status: JourneyStepExecutionStatus
        retryCount: number
        step: { maxRetries: number }
      }) =>
        se.status === JourneyStepExecutionStatus.PENDING &&
        se.retryCount > 0 &&
        se.retryCount < se.step.maxRetries
    )

    for (const pendingRetry of pendingRetries) {
      this.logger.log("Recovering lost retry timer", {
        executionId: execution.id,
        stepExecutionId: pendingRetry.id,
        stepName: pendingRetry.step.name,
        retryCount: pendingRetry.retryCount,
        maxRetries: pendingRetry.step.maxRetries,
      })

      this.eventEmitter.emit(
        JourneyStepRetryingEvent.eventName,
        new JourneyStepRetryingEvent(
          pendingRetry.id,
          execution.id,
          pendingRetry.stepId,
          pendingRetry.retryCount,
          pendingRetry.step.maxRetries,
          this.RECOVERY_RETRY_DELAY_MS
        )
      )
    }

    return pendingRetries.length
  }

  /**
   * Check WAITING steps for timeout and fail if exceeded
   * Returns { timedOut: number, hasActiveWaiting: boolean }
   */
  private async checkWaitingStepsTimeout(
    execution: OrphanedExecutionWithStepDetails
  ): Promise<{ timedOut: number; hasActiveWaiting: boolean }> {
    const waitingSteps = execution.stepExecutions.filter(
      (se: { status: JourneyStepExecutionStatus }) =>
        se.status === JourneyStepExecutionStatus.WAITING
    )

    let timedOut = 0
    let hasActiveWaiting = false

    for (const waitingStep of waitingSteps) {
      const waitDuration = waitingStep.startedAt
        ? Date.now() - waitingStep.startedAt.getTime()
        : Date.now() - execution.createdAt.getTime()

      if (waitDuration > this.WAITING_STEP_TIMEOUT_MS) {
        this.logger.warn("WAITING step exceeded timeout, failing execution", {
          executionId: execution.id,
          stepName: waitingStep.step.name,
          waitDurationMs: waitDuration,
          timeoutMs: this.WAITING_STEP_TIMEOUT_MS,
        })
        await this.failExecution(
          execution.id,
          `Step "${waitingStep.step.name}" waiting timeout exceeded (${Math.round(waitDuration / (60 * 60 * 1000))}h)`,
          "WAITING_TIMEOUT"
        )
        timedOut++
      } else {
        this.logger.debug("WAITING step still within timeout, skipping recovery", {
          executionId: execution.id,
          stepName: waitingStep.step.name,
          waitDurationMs: waitDuration,
          remainingMs: this.WAITING_STEP_TIMEOUT_MS - waitDuration,
        })
        hasActiveWaiting = true
      }
    }

    return { timedOut, hasActiveWaiting }
  }

  /**
   * Recover orphaned executions after server restart
   *
   * Handles:
   * 1. RUNNING executions with checkpoint - resume from checkpoint
   * 2. WAITING steps (async callbacks, human review) - check timeout
   * 3. PENDING steps with retryCount > 0 - reschedule via Bull queue
   * 4. RUNNING steps without checkpoint - re-execute from first step
   */
  // eslint-disable-next-line sonarjs/cognitive-complexity -- Complex recovery logic handling multiple execution states and recovery paths
  async recoverOrphanedExecutions(): Promise<void> {
    this.logger.log("Starting comprehensive orphan recovery...")

    const orphaned = await this.journeyExecutionsRepository.findOrphanedExecutionsWithStepDetails()

    if (orphaned.length === 0) {
      this.logger.log("No orphaned executions found")
      return
    }

    this.logger.warn(`Found ${orphaned.length} orphaned executions to process`)

    let recovered = 0
    let failed = 0
    let retriesRescheduled = 0
    let waitingTimedOut = 0

    for (const execution of orphaned) {
      try {
        // Check for PENDING steps with retryCount > 0 (lost retry timers)
        const retriesRecovered = this.recoverPendingRetries(execution)
        retriesRescheduled += retriesRecovered

        // If we rescheduled retries, skip checkpoint-based recovery
        if (retriesRecovered > 0) {
          recovered++
          continue
        }

        // Check for WAITING steps (human review, async callbacks)
        const waitingResult = await this.checkWaitingStepsTimeout(execution)
        waitingTimedOut += waitingResult.timedOut

        // If there's an active waiting step, don't do checkpoint recovery
        if (waitingResult.hasActiveWaiting) {
          continue
        }

        // Standard checkpoint-based recovery for RUNNING/PENDING executions
        const fullExecution = await this.journeyExecutionsRepository.findByIdWithDetails(
          execution.id
        )
        if (!fullExecution) continue

        const checkpoint = (fullExecution.context as Record<string, unknown>)?._checkpoint as
          | { stepId: string; status: string }
          | undefined

        const journey = await this.journeysRepository.findById(fullExecution.journeyId)
        if (!journey) {
          await this.failExecution(execution.id, "Journey not found during recovery", "NOT_FOUND")
          failed++
          continue
        }

        // Determine which step to resume from
        let stepToExecute: string | null = null

        if (checkpoint?.status === "EXECUTING") {
          // Re-execute interrupted step
          stepToExecute = checkpoint.stepId
        } else if (checkpoint?.status === "COMPLETED") {
          // Find next step after completed one
          const completedStep = journey.steps.find((s) => s.id === checkpoint.stepId)
          if (completedStep) {
            const sortedSteps = journey.steps
              .filter((s) => s.isEnabled)
              .sort((a, b) =>
                a.orderIndex.localeCompare(b.orderIndex, undefined, { numeric: true })
              )
            const idx = sortedSteps.findIndex((s) => s.id === checkpoint.stepId)
            stepToExecute = sortedSteps[idx + 1]?.id || null
          }
        } else {
          // No checkpoint - start from first step
          stepToExecute = this.findFirstStep(journey.steps)?.id || null
        }

        if (stepToExecute) {
          this.logger.log(`Resuming execution ${execution.id} at step ${stepToExecute}`)
          this.eventEmitter.emit(
            ExecuteStepEvent.eventName,
            new ExecuteStepEvent(execution.id, stepToExecute, journey.steps, fullExecution.context)
          )
          recovered++
        } else {
          await this.completeExecution(execution.id)
          recovered++
        }
      } catch (error) {
        this.logger.error(`Recovery failed for ${execution.id}`, {
          error: error instanceof Error ? error.message : String(error),
        })
        failed++
      }
    }

    this.logger.log("Orphan recovery completed", {
      total: orphaned.length,
      recovered,
      failed,
      retriesRescheduled,
      waitingTimedOut,
    })
  }

  /**
   * Find first enabled step by orderIndex
   * Excludes trigger step (APPLICATION_RECEIVED) as it's not executable
   */
  private findFirstStep(
    steps: JourneyStepWithNotificationsDto[]
  ): JourneyStepWithNotificationsDto | null {
    const sorted = steps
      .filter((s) => s.isEnabled && s.type !== JourneyStepType.APPLICATION_RECEIVED)
      .sort((a, b) => a.orderIndex.localeCompare(b.orderIndex, undefined, { numeric: true }))
    return sorted[0] || null
  }

  /**
   * Merge step output into journey context
   */
  private mergeStepOutput(
    context: Record<string, unknown>,
    stepId: string,
    stepName: string,
    output: Record<string, unknown>
  ): Record<string, unknown> {
    const steps = (context.steps as Record<string, unknown>) || {}
    return {
      ...context,
      steps: {
        ...steps,
        [stepId]: {
          name: stepName,
          completedAt: new Date().toISOString(),
          output,
        },
      },
      lastStepOutput: output,
    }
  }

  /**
   * Build application object for StepExecutionContext from ApplicationForExecution
   */
  private buildApplicationContext(
    application: ApplicationForExecution
  ): StepExecutionContext["application"] {
    return {
      id: application.id,
      applicantId: application.applicantId,
      jobPostingId: application.jobPostingId,
      organizationId: application.organizationId,
      status: application.status,
      resumeUrl: application.resumeUrl ?? undefined,
      formResponses: (application.evaluationData as Record<string, unknown>) || {},
    }
  }

  /**
   * Get application data for step execution context via JOIN
   */
  private async getApplicationForExecution(
    executionId: string
  ): Promise<StepExecutionContext["application"] | null> {
    const executionWithApp =
      await this.journeyExecutionsRepository.findByIdWithApplication(executionId)
    if (!executionWithApp) {
      return null
    }
    return this.buildApplicationContext(executionWithApp.application)
  }

  // ============================================================================
  // KANBAN & APPROVAL METHODS
  // ============================================================================

  /**
   * Get all executions for a journey formatted for kanban display
   */
  async getExecutionsForKanban(
    journeyId: string,
    organizationId: string
  ): Promise<JourneyExecutionsResponseDto> {
    return this.journeyExecutionsRepository.getExecutionsForKanban(journeyId, organizationId)
  }

  /**
   * Get resume info for an execution
   */
  async getResumeInfo(
    executionId: string,
    journeyId: string,
    organizationId: string
  ): Promise<{ resumeUrl: string | null; resumeFileName: string | null } | null> {
    return this.journeyExecutionsRepository.getResumeInfo(executionId, journeyId, organizationId)
  }

  /**
   * Approve an execution that is waiting for manual approval or human review
   */
  async approveExecution(
    executionId: string,
    journeyId: string,
    organizationId: string,
    userId: string,
    dto: ApproveExecutionDto
  ): Promise<void> {
    this.logger.log("Approving execution", { executionId, userId })

    // 1. Get execution with details
    const execution = await this.journeyExecutionsRepository.findByIdWithDetails(executionId)
    if (!execution) {
      throw new NotFoundException(`Execution not found: ${executionId}`)
    }

    if (execution.journeyId !== journeyId || execution.organizationId !== organizationId) {
      throw new NotFoundException(`Execution not found: ${executionId}`)
    }

    // 2. Find the current step execution in WAITING status
    const currentStepExec =
      await this.stepExecutionsRepository.findWaitingStepExecution(executionId)

    if (!currentStepExec) {
      throw new BadRequestException("No step is waiting for approval")
    }

    // 3. Check if this step is waiting for human review (post-execution, e.g., CV analysis)
    const stepOutput = (currentStepExec.output as Record<string, unknown>) || {}
    const isHumanReview = stepOutput.requiresHumanReview === true

    // 4. Check if an approval decision already exists (idempotency guard)
    const decisionExists = await this.approvalDecisionsRepository.existsForStepExecution(
      currentStepExec.id
    )
    if (decisionExists) {
      throw new BadRequestException("An approval decision has already been made for this step")
    }

    // 5. Create approval decision record
    await this.approvalDecisionsRepository.create({
      stepExecutionId: currentStepExec.id,
      executionId,
      organizationId,
      decision: "APPROVED",
      approvalType: isHumanReview ? "HUMAN_REVIEW" : "MANUAL_EXECUTION",
      notes: dto.notes || null,
      decidedById: userId,
    })

    if (isHumanReview) {
      // Human review flow (post-execution): Step already executed, just need to approve
      // Mark step as COMPLETED and emit event to progress to next step

      await this.stepExecutionsRepository.markCompleted(
        currentStepExec.id,
        stepOutput,
        (stepOutput.durationMs as number) || 0
      )

      // Get journey for context update
      const journey = await this.journeysRepository.findById(execution.journeyId)
      if (journey) {
        const step = journey.steps.find((s) => s.id === currentStepExec.stepId)
        if (step) {
          const updatedContext = this.mergeStepOutput(
            execution.context,
            step.id,
            step.name,
            stepOutput
          )
          await this.journeyExecutionsRepository.updateContext(executionId, updatedContext)
        }
      }

      // Emit completion event to trigger progression to next step
      this.eventEmitter.emit(
        JourneyStepCompletedEvent.eventName,
        new JourneyStepCompletedEvent(
          currentStepExec.id,
          executionId,
          currentStepExec.stepId,
          stepOutput,
          (stepOutput.durationMs as number) || 0
        )
      )

      this.logger.log("Human review approved - proceeding to next step", {
        executionId,
        stepId: currentStepExec.stepId,
      })
      return
    }

    // Manual approval flow (pre-execution): Emit event to execute step asynchronously
    const stepConfig = (currentStepExec.step.config as Record<string, unknown>) || {}
    if (!stepConfig.requiresApproval) {
      throw new BadRequestException("This step does not require approval")
    }

    // Emit event to execute the step asynchronously
    // The StepApprovalListener will handle the actual execution
    this.eventEmitter.emit(
      ExecuteApprovedStepEvent.eventName,
      new ExecuteApprovedStepEvent(currentStepExec.id, executionId, currentStepExec.stepId)
    )

    this.logger.log("Manual approval granted - step execution triggered via event", {
      executionId,
      stepId: currentStepExec.stepId,
    })
    // Return immediately - frontend will poll/refresh to see result
  }

  /**
   * Reject an execution that is waiting for manual approval or human review
   */
  async rejectExecution(
    executionId: string,
    journeyId: string,
    organizationId: string,
    userId: string,
    dto: RejectExecutionDto
  ): Promise<void> {
    this.logger.log("Rejecting execution", { executionId, userId })

    // 1. Get execution
    const execution = await this.journeyExecutionsRepository.findByIdWithDetails(executionId)
    if (!execution) {
      throw new NotFoundException(`Execution not found: ${executionId}`)
    }

    if (execution.journeyId !== journeyId || execution.organizationId !== organizationId) {
      throw new NotFoundException(`Execution not found: ${executionId}`)
    }

    // 2. Find the current step execution in WAITING status
    const currentStepExec =
      await this.stepExecutionsRepository.findWaitingStepExecution(executionId)

    if (!currentStepExec) {
      throw new BadRequestException("No step is waiting for approval")
    }

    // 3. Check if this is human review (post-execution) or manual approval (pre-execution)
    const stepOutput = (currentStepExec.output as Record<string, unknown>) || {}
    const isHumanReview = stepOutput.requiresHumanReview === true

    // 4. Check if an approval decision already exists (idempotency guard)
    const decisionExists = await this.approvalDecisionsRepository.existsForStepExecution(
      currentStepExec.id
    )
    if (decisionExists) {
      throw new BadRequestException("An approval decision has already been made for this step")
    }

    // 5. Create rejection decision record
    await this.approvalDecisionsRepository.create({
      stepExecutionId: currentStepExec.id,
      executionId,
      organizationId,
      decision: "REJECTED",
      approvalType: isHumanReview ? "HUMAN_REVIEW" : "MANUAL_EXECUTION",
      notes: dto.notes || null,
      decidedById: userId,
    })

    // 6. Mark step execution as failed
    const rejectReason = isHumanReview
      ? "Candidate rejected by human review"
      : "Rejected by approver"

    await this.stepExecutionsRepository.markFailed(
      currentStepExec.id,
      rejectReason,
      isHumanReview ? "HUMAN_REVIEW_REJECTED" : "APPROVAL_REJECTED"
    )

    // 7. Emit step failed event - StepFailedListener will handle journey failure
    // Note: We use the rejection reason with notes for the event, so the failure error message is descriptive
    const failureMessage = dto.notes ? `Rejected: ${dto.notes}` : rejectReason
    this.eventEmitter.emit(
      JourneyStepFailedEvent.eventName,
      new JourneyStepFailedEvent(
        currentStepExec.id,
        executionId,
        currentStepExec.stepId,
        failureMessage,
        isHumanReview ? "HUMAN_REVIEW_REJECTED" : "APPROVAL_REJECTED",
        false, // willRetry
        0 // retryCount
      )
    )

    // Note: Journey failure is handled by StepFailedListener when willRetry=false
    // We don't call failExecution() directly to avoid double failure

    this.logger.log("Execution rejected", {
      executionId,
      stepId: currentStepExec.stepId,
      isHumanReview,
      reason: dto.notes,
    })
  }

  /**
   * Execute a step that was approved via manual approval flow.
   * This is called asynchronously by StepApprovalListener after approveExecution() emits an event.
   * The step execution already exists in WAITING state.
   */
  async executeApprovedStep(
    executionId: string,
    stepExecutionId: string,
    stepId: string
  ): Promise<void> {
    this.logger.log("Executing approved step", { executionId, stepExecutionId, stepId })

    try {
      // 1. Get execution
      const execution = await this.journeyExecutionsRepository.findByIdWithDetails(executionId)
      if (!execution) {
        this.logger.error("Execution not found for approved step", { executionId })
        return
      }

      // 2. Update step execution status to RUNNING
      await this.stepExecutionsRepository.markRunning(stepExecutionId)

      // 3. Get journey for steps
      const journey = await this.journeysRepository.findById(execution.journeyId)
      if (!journey) {
        await this.failStepExecution(stepExecutionId, executionId, stepId, "Journey not found")
        return
      }

      // 4. Find the step that was approved
      const step = journey.steps.find((s) => s.id === stepId)
      if (!step) {
        await this.failStepExecution(stepExecutionId, executionId, stepId, "Step not found")
        return
      }

      // 5. Get step execution with details for executing
      const stepExecWithDetails =
        await this.stepExecutionsRepository.findByIdWithDetails(stepExecutionId)
      if (!stepExecWithDetails) {
        await this.failStepExecution(
          stepExecutionId,
          executionId,
          stepId,
          "Step execution not found"
        )
        return
      }

      // 6. Fetch application data via JOIN
      const applicationContext = await this.getApplicationForExecution(executionId)
      if (!applicationContext) {
        await this.failStepExecution(stepExecutionId, executionId, stepId, "Application not found")
        return
      }

      // 7. Build step context
      const stepContext: StepExecutionContext = {
        stepExecutionId,
        executionId,
        journeyId: execution.journeyId,
        step: {
          id: step.id,
          type: step.type as JourneyStepType,
          name: step.name,
          config: step.config as Record<string, unknown>,
          timeoutSeconds: step.timeoutSeconds,
          maxRetries: step.maxRetries,
          retryDelayMs: step.retryDelayMs,
        },
        journeyContext: execution.context,
        application: applicationContext,
        retryAttempt: 0,
      }

      // 8. Execute the step
      const result = await this.stepExecutionService.executeStep(stepExecWithDetails, stepContext)

      // 9. Handle result
      if (result.success) {
        const updatedContext = this.mergeStepOutput(
          execution.context,
          step.id,
          step.name,
          result.output || {}
        )
        await this.journeyExecutionsRepository.updateContext(executionId, updatedContext)

        this.logger.log("Approved step executed successfully", {
          executionId,
          stepId,
          requiresHumanReview: (result.output as Record<string, unknown>)?.requiresHumanReview,
        })
        // Note: If step output has requiresHumanReview: true, the step is now WAITING
        // for human review and will remain in that state until user approves/rejects.
        // If requiresHumanReview: false, StepExecutionService has already emitted
        // JourneyStepCompletedEvent which triggers progression to next step.
      } else {
        // Step execution failed
        this.logger.error("Approved step execution failed", {
          executionId,
          stepId,
          error: result.error,
        })
        // Note: StepExecutionService.handleFailure already emits JourneyStepFailedEvent
        // and marks the step as failed, so no additional action needed here.
      }
    } catch (error) {
      this.logger.error("Error executing approved step", {
        error: error instanceof Error ? error.message : String(error),
        executionId,
        stepExecutionId,
        stepId,
      })
      await this.failStepExecution(
        stepExecutionId,
        executionId,
        stepId,
        error instanceof Error ? error.message : "Unknown error"
      )
    }
  }

  /**
   * Helper to fail a step execution and emit failure event
   * The StepFailedListener will handle failing the entire journey
   */
  private async failStepExecution(
    stepExecutionId: string,
    executionId: string,
    stepId: string,
    reason: string
  ): Promise<void> {
    await this.stepExecutionsRepository.markFailed(stepExecutionId, reason, "INTERNAL_ERROR")

    // Emit failure event so StepFailedListener can fail the journey
    this.eventEmitter.emit(
      JourneyStepFailedEvent.eventName,
      new JourneyStepFailedEvent(
        stepExecutionId,
        executionId,
        stepId,
        reason,
        "INTERNAL_ERROR",
        false, // willRetry - internal errors don't retry
        0 // retryCount
      )
    )
  }
}
