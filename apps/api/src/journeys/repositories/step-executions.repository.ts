import { Injectable } from "@nestjs/common"
import {
  JourneyEventAction,
  JourneyNotificationChannel,
  JourneyStepExecution,
  JourneyStepExecutionStatus,
  NotificationTriggerCondition,
  Prisma,
} from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"
import { StepExecutionDto, StepExecutionWithDetailsDto } from "../dtos/step-execution.dto"
import { JourneyEventsRepository } from "./journey-events.repository"

// Types for Prisma queries with relations
type StepExecutionWithRelations = JourneyStepExecution & {
  step?: {
    id: string
    name: string
    type: string
    config: Prisma.JsonValue
    orderIndex: string
  }
  execution?: {
    id: string
    journeyId: string
    applicationId: string
    status: string
  }
}

export interface CreateStepExecutionData {
  executionId: string
  stepId: string
  status?: JourneyStepExecutionStatus // Default: PENDING, can be WAITING for approval gates
}

@Injectable()
export class StepExecutionsRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsRepository: JourneyEventsRepository
  ) {}

  /**
   * Get execution context (journeyId, organizationId) for logging
   */
  private async getExecutionContext(
    executionId: string
  ): Promise<{ journeyId: string; organizationId: string } | null> {
    const execution = await this.prisma.journeyExecution.findFirst({
      where: { id: executionId },
      select: { journeyId: true, organizationId: true },
    })
    return execution
  }

  /**
   * Transform Prisma model to DTO
   */
  private toDto(stepExecution: JourneyStepExecution): StepExecutionDto {
    return {
      id: stepExecution.id,
      executionId: stepExecution.executionId,
      stepId: stepExecution.stepId,
      status: stepExecution.status,
      startedAt: stepExecution.startedAt,
      completedAt: stepExecution.completedAt,
      output: stepExecution.output as Record<string, unknown> | null,
      error: stepExecution.error,
      errorCode: stepExecution.errorCode,
      retryCount: stepExecution.retryCount,
      lastRetryAt: stepExecution.lastRetryAt,
      durationMs: stepExecution.durationMs,
      createdAt: stepExecution.createdAt,
      updatedAt: stepExecution.updatedAt,
    }
  }

  /**
   * Transform to detailed DTO
   */
  private toWithDetailsDto(stepExecution: StepExecutionWithRelations): StepExecutionWithDetailsDto {
    return {
      ...this.toDto(stepExecution),
      step: stepExecution.step
        ? {
            id: stepExecution.step.id,
            name: stepExecution.step.name,
            type: stepExecution.step.type,
            config: stepExecution.step.config as Record<string, unknown>,
            orderIndex: stepExecution.step.orderIndex,
          }
        : undefined,
    }
  }

  /**
   * Create a new step execution
   */
  async create(data: CreateStepExecutionData): Promise<StepExecutionDto> {
    const stepExecution = await this.prisma.journeyStepExecution.create({
      data: {
        executionId: data.executionId,
        stepId: data.stepId,
        status: data.status ?? JourneyStepExecutionStatus.PENDING,
      },
    })

    return this.toDto(stepExecution)
  }

  /**
   * Find step execution by ID with step details
   */
  async findByIdWithDetails(stepExecutionId: string): Promise<StepExecutionWithDetailsDto | null> {
    const stepExecution = await this.prisma.journeyStepExecution.findFirst({
      where: {
        id: stepExecutionId,
        deletedAt: null,
      },
      include: {
        step: {
          select: {
            id: true,
            name: true,
            type: true,
            config: true,
            orderIndex: true,
          },
        },
      },
    })

    return stepExecution ? this.toWithDetailsDto(stepExecution) : null
  }

  /**
   * Update step execution status
   */
  async updateStatus(
    stepExecutionId: string,
    status: JourneyStepExecutionStatus,
    additionalData?: {
      startedAt?: Date
      completedAt?: Date
      output?: Record<string, unknown> | null
      error?: string | null
      errorCode?: string | null
      durationMs?: number | null
    }
  ): Promise<StepExecutionDto | null> {
    const stepExecution = await this.prisma.journeyStepExecution.update({
      where: { id: stepExecutionId },
      data: {
        status,
        ...(additionalData?.startedAt && { startedAt: additionalData.startedAt }),
        ...(additionalData?.completedAt && { completedAt: additionalData.completedAt }),
        ...(additionalData?.output !== undefined && {
          output: additionalData.output as Prisma.InputJsonValue,
        }),
        ...(additionalData?.error !== undefined && { error: additionalData.error }),
        ...(additionalData?.errorCode !== undefined && { errorCode: additionalData.errorCode }),
        ...(additionalData?.durationMs !== undefined && { durationMs: additionalData.durationMs }),
      },
    })

    return this.toDto(stepExecution)
  }

  /**
   * Mark step as started (RUNNING)
   */
  async markStarted(stepExecutionId: string): Promise<StepExecutionDto | null> {
    return this.updateStatus(stepExecutionId, JourneyStepExecutionStatus.RUNNING, {
      startedAt: new Date(),
    })
  }

  /**
   * Mark step as completed (COMPLETED)
   */
  async markCompleted(
    stepExecutionId: string,
    output: Record<string, unknown>,
    durationMs: number
  ): Promise<StepExecutionDto | null> {
    const result = await this.updateStatus(stepExecutionId, JourneyStepExecutionStatus.COMPLETED, {
      completedAt: new Date(),
      output,
      durationMs,
    })

    if (result) {
      const ctx = await this.getExecutionContext(result.executionId)
      if (ctx) {
        await this.eventsRepository.create({
          action: JourneyEventAction.STEP_EXECUTION_COMPLETED,
          journeyId: ctx.journeyId,
          executionId: result.executionId,
          stepId: result.stepId,
          organizationId: ctx.organizationId,
          metadata: { durationMs },
        })
      }
    }

    return result
  }

  /**
   * Mark step as failed (FAILED)
   */
  async markFailed(
    stepExecutionId: string,
    error: string,
    errorCode: string,
    durationMs?: number,
    willRetry?: boolean,
    output?: Record<string, unknown> | null
  ): Promise<StepExecutionDto | null> {
    const result = await this.updateStatus(stepExecutionId, JourneyStepExecutionStatus.FAILED, {
      completedAt: new Date(),
      error,
      errorCode,
      durationMs: durationMs ?? null,
      output: output ?? null,
    })

    if (result) {
      const ctx = await this.getExecutionContext(result.executionId)
      if (ctx) {
        await this.eventsRepository.create({
          action: JourneyEventAction.STEP_EXECUTION_FAILED,
          journeyId: ctx.journeyId,
          executionId: result.executionId,
          stepId: result.stepId,
          organizationId: ctx.organizationId,
          metadata: { error, errorCode, willRetry: willRetry ?? false },
        })
      }
    }

    return result
  }

  /**
   * Mark step as waiting (WAITING) - for async steps
   */
  async markWaiting(
    stepExecutionId: string,
    callbackId?: string
  ): Promise<StepExecutionDto | null> {
    const stepExecution = await this.prisma.journeyStepExecution.update({
      where: { id: stepExecutionId },
      data: {
        status: JourneyStepExecutionStatus.WAITING,
        output: callbackId ? { callbackId } : null,
      },
    })

    return this.toDto(stepExecution)
  }

  /**
   * Mark step as waiting for human review
   * Used when a step completes but requires manual approval to continue
   * (e.g., CV analysis requires human decision to approve/reject candidate)
   */
  async markWaitingForHumanReview(
    stepExecutionId: string,
    output: Record<string, unknown>,
    durationMs: number
  ): Promise<StepExecutionDto | null> {
    const stepExecution = await this.prisma.journeyStepExecution.update({
      where: { id: stepExecutionId },
      data: {
        status: JourneyStepExecutionStatus.WAITING,
        completedAt: new Date(),
        output: output as Prisma.InputJsonValue,
        durationMs,
      },
    })

    return this.toDto(stepExecution)
  }

  /**
   * Mark step as running (RUNNING) - when approved from WAITING
   */
  async markRunning(stepExecutionId: string): Promise<StepExecutionDto | null> {
    const stepExecution = await this.prisma.journeyStepExecution.update({
      where: { id: stepExecutionId },
      data: {
        status: JourneyStepExecutionStatus.RUNNING,
        startedAt: new Date(),
      },
    })

    return this.toDto(stepExecution)
  }

  /**
   * Increment retry count and update last retry timestamp
   */
  async incrementRetryCount(stepExecutionId: string): Promise<StepExecutionDto | null> {
    const stepExecution = await this.prisma.journeyStepExecution.update({
      where: { id: stepExecutionId },
      data: {
        retryCount: { increment: 1 },
        lastRetryAt: new Date(),
        // Reset status to PENDING for retry
        status: JourneyStepExecutionStatus.PENDING,
        // Clear previous error
        error: null,
        errorCode: null,
        completedAt: null,
      },
    })

    const result = this.toDto(stepExecution)
    const ctx = await this.getExecutionContext(result.executionId)
    if (ctx) {
      await this.eventsRepository.create({
        action: JourneyEventAction.STEP_EXECUTION_RETRIED,
        journeyId: ctx.journeyId,
        executionId: result.executionId,
        stepId: result.stepId,
        organizationId: ctx.organizationId,
        metadata: { retryAttempt: result.retryCount },
      })
    }

    return result
  }

  /**
   * Find enabled notifications for a step that should be dispatched based on trigger condition
   * Used by notification dispatch listener to find applicable notifications
   */
  async findStepNotificationsForDispatch(
    stepId: string,
    triggerCondition: NotificationTriggerCondition
  ): Promise<
    Array<{
      id: string
      channel: JourneyNotificationChannel
      triggerOn: NotificationTriggerCondition
      config: unknown
    }>
  > {
    return this.prisma.journeyStepNotification.findMany({
      where: {
        stepId,
        isEnabled: true,
        deletedAt: null,
        OR: [{ triggerOn: triggerCondition }, { triggerOn: NotificationTriggerCondition.ALWAYS }],
      },
      select: {
        id: true,
        channel: true,
        triggerOn: true,
        config: true,
      },
    })
  }

  /**
   * Find step execution in WAITING status for a given execution
   * Used for approval/rejection workflows
   */
  async findWaitingStepExecution(executionId: string): Promise<{
    id: string
    stepId: string
    output: Prisma.JsonValue
    step: {
      id: string
      config: Prisma.JsonValue
    }
  } | null> {
    return this.prisma.journeyStepExecution.findFirst({
      where: {
        executionId,
        status: JourneyStepExecutionStatus.WAITING,
        deletedAt: null,
      },
      select: {
        id: true,
        stepId: true,
        output: true,
        step: {
          select: {
            id: true,
            config: true,
          },
        },
      },
    })
  }
}
