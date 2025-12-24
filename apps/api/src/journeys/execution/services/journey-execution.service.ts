import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { EventEmitter2 } from "@nestjs/event-emitter"
import { JourneyExecutionStatus, JourneyStepType } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { ApplicationsService } from "../../../applications/services/applications.service"
import {
  ApproveExecutionDto,
  JourneyExecutionDto,
  JourneyExecutionsResponseDto,
  RejectExecutionDto,
} from "../../dtos/journey-execution.dto"
import { JourneyStepWithNotificationsDto } from "../../dtos/journey-step.dto"
import { ApprovalDecisionsRepository } from "../../repositories/approval-decisions.repository"
import { JourneyExecutionsRepository } from "../../repositories/journey-executions.repository"
import { JourneysRepository } from "../../repositories/journeys.repository"
import { StepExecutionsRepository } from "../../repositories/step-executions.repository"
import { ExecuteStepEvent, JourneyExecutionStartedEvent } from "../events/journey-execution.events"
import { StepExecutionContext } from "../interfaces"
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
    private readonly stepExecutionService: StepExecutionService,
    @Inject(forwardRef(() => ApplicationsService))
    private readonly applicationsService: ApplicationsService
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

    // Fetch application data for context
    const application = await this.applicationsService.findById(
      options.applicationId,
      options.organizationId
    )
    const context = {
      trigger: {
        ...(options.triggerData || {}),
        triggeredAt: new Date().toISOString(),
      },
      application: {
        id: application.id,
        applicantId: application.applicantId,
        jobPostingId: application.jobPostingId,
        organizationId: application.organizationId,
        status: application.status,
        resumeUrl: application.resumeUrl,
        formResponses: application.evaluationData || {},
      },
      steps: {},
    }

    // Create execution with full context
    const execution = await this.journeyExecutionsRepository.create({
      journeyId: options.journeyId,
      applicationId: options.applicationId,
      organizationId: options.organizationId,
      journeyVersion: journey.version,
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

    // Emit event to execute first step
    this.eventEmitter.emit(
      ExecuteStepEvent.eventName,
      new ExecuteStepEvent(execution.id, firstStep.id, journey.steps, context)
    )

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
    const stepInput = {
      trigger: context.trigger,
      application: context.application,
    }
    const stepExecution = await this.stepExecutionsRepository.create({
      executionId,
      stepId: step.id,
      input: stepInput,
    })

    // 6. Build step context
    const stepContext: StepExecutionContext = {
      stepExecutionId: stepExecution.id,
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

  /**
   * Recover orphaned executions after server restart
   */
  async recoverOrphanedExecutions(): Promise<void> {
    this.logger.log("Starting orphan recovery...")

    const orphaned = await this.journeyExecutionsRepository.findByStatus([
      JourneyExecutionStatus.RUNNING,
      JourneyExecutionStatus.PENDING,
    ])

    if (orphaned.length === 0) {
      this.logger.log("No orphaned executions")
      return
    }

    this.logger.warn(`Found ${orphaned.length} orphaned executions`)

    for (const execution of orphaned) {
      try {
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
        } else {
          await this.completeExecution(execution.id)
        }
      } catch (error) {
        this.logger.error(`Recovery failed for ${execution.id}`, {
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }
  }

  /**
   * Find first enabled step by orderIndex
   */
  private findFirstStep(
    steps: JourneyStepWithNotificationsDto[]
  ): JourneyStepWithNotificationsDto | null {
    const sorted = steps
      .filter((s) => s.isEnabled)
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
   * Approve an execution that is waiting for manual approval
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

    // 3. Verify this step requires approval (race condition check)
    const stepConfig = (currentStepExec.step.config as Record<string, unknown>) || {}
    if (!stepConfig.requiresApproval) {
      throw new BadRequestException("This step does not require approval")
    }

    // 4. Check if decision already exists (idempotency guard)
    const decisionExists = await this.approvalDecisionsRepository.existsForStepExecution(
      currentStepExec.id
    )
    if (decisionExists) {
      throw new BadRequestException("A decision has already been made for this step")
    }

    // 5. Create approval decision record
    await this.approvalDecisionsRepository.create({
      stepExecutionId: currentStepExec.id,
      executionId,
      organizationId,
      decision: "APPROVED",
      notes: dto.notes || null,
      decidedById: userId,
    })

    // 6. Update step execution status to RUNNING
    await this.stepExecutionsRepository.markRunning(currentStepExec.id)

    // 7. Get journey for steps
    const journey = await this.journeysRepository.findById(execution.journeyId)
    if (!journey) {
      throw new NotFoundException(`Journey not found: ${execution.journeyId}`)
    }

    // 8. Find the step that was approved
    const step = journey.steps.find((s) => s.id === currentStepExec.stepId)
    if (!step) {
      throw new NotFoundException(`Step not found: ${currentStepExec.stepId}`)
    }

    // 9. Get step execution with details for executing
    const stepExecWithDetails = await this.stepExecutionsRepository.findByIdWithDetails(
      currentStepExec.id
    )
    if (!stepExecWithDetails) {
      throw new NotFoundException(`Step execution not found: ${currentStepExec.id}`)
    }

    // 10. Build step context and execute
    const stepInput = (currentStepExec.input as Record<string, unknown>) || {}
    const stepContext: StepExecutionContext = {
      stepExecutionId: currentStepExec.id,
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
      input: stepInput,
      journeyContext: execution.context,
      application: (execution.context.application as StepExecutionContext["application"]) || {
        id: execution.applicationId,
        applicantId: "",
        jobPostingId: "",
        organizationId: execution.organizationId,
        status: "PENDING",
        formResponses: {},
      },
      retryAttempt: 0,
    }

    // 11. Execute the step
    const result = await this.stepExecutionService.executeStep(stepExecWithDetails, stepContext)

    // 12. Handle result
    if (result.success) {
      const updatedContext = this.mergeStepOutput(
        execution.context,
        step.id,
        step.name,
        result.output || {}
      )
      await this.journeyExecutionsRepository.updateContext(executionId, updatedContext)
    }
    // Note: Step completion/failure events will be emitted by StepExecutionService,
    // which will trigger the StepCompletedListener to progress to next step

    this.logger.log("Execution approved and step executed", {
      executionId,
      stepId: currentStepExec.stepId,
      success: result.success,
    })
  }

  /**
   * Reject an execution that is waiting for manual approval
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

    // 3. Verify this step requires approval (race condition check)
    const stepConfig = (currentStepExec.step.config as Record<string, unknown>) || {}
    if (!stepConfig.requiresApproval) {
      throw new BadRequestException("This step does not require approval")
    }

    // 4. Check if decision already exists (idempotency guard)
    const decisionExists = await this.approvalDecisionsRepository.existsForStepExecution(
      currentStepExec.id
    )
    if (decisionExists) {
      throw new BadRequestException("A decision has already been made for this step")
    }

    // 5. Create rejection decision record
    await this.approvalDecisionsRepository.create({
      stepExecutionId: currentStepExec.id,
      executionId,
      organizationId,
      decision: "REJECTED",
      notes: dto.notes || null,
      decidedById: userId,
    })

    // 7. Mark step execution as failed
    await this.stepExecutionsRepository.markFailed(
      currentStepExec.id,
      "Rejected by approver",
      "APPROVAL_REJECTED"
    )

    // 8. Fail the entire journey execution
    await this.failExecution(
      executionId,
      dto.notes ? `Rejected: ${dto.notes}` : "Rejected by approver",
      "APPROVAL_REJECTED"
    )

    this.logger.log("Execution rejected", {
      executionId,
      stepId: currentStepExec.stepId,
      reason: dto.notes,
    })
  }
}
