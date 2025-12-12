import { Injectable } from "@nestjs/common"
import { JourneyStepExecution, JourneyStepExecutionStatus, Prisma } from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"
import { StepExecutionDto, StepExecutionWithDetailsDto } from "../dtos/step-execution.dto"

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
  input?: Record<string, unknown>
}

export interface UpdateStepExecutionData {
  status?: JourneyStepExecutionStatus
  startedAt?: Date
  completedAt?: Date
  input?: Record<string, unknown>
  output?: Record<string, unknown> | null
  error?: string | null
  errorCode?: string | null
  retryCount?: number
  lastRetryAt?: Date | null
  durationMs?: number | null
}

@Injectable()
export class StepExecutionsRepository {
  constructor(private readonly prisma: PrismaService) {}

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
      input: stepExecution.input as Record<string, unknown>,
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
        input: (data.input || {}) as Prisma.InputJsonValue,
        status: JourneyStepExecutionStatus.PENDING,
      },
    })

    return this.toDto(stepExecution)
  }

  /**
   * Find step execution by ID
   */
  async findById(stepExecutionId: string): Promise<StepExecutionDto | null> {
    const stepExecution = await this.prisma.journeyStepExecution.findFirst({
      where: {
        id: stepExecutionId,
        deletedAt: null,
      },
    })

    return stepExecution ? this.toDto(stepExecution) : null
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
   * Find step execution by execution ID and step ID
   */
  async findByExecutionAndStep(
    executionId: string,
    stepId: string
  ): Promise<StepExecutionDto | null> {
    const stepExecution = await this.prisma.journeyStepExecution.findFirst({
      where: {
        executionId,
        stepId,
        deletedAt: null,
      },
    })

    return stepExecution ? this.toDto(stepExecution) : null
  }

  /**
   * Find all step executions for a journey execution
   */
  async findByExecutionId(executionId: string): Promise<StepExecutionWithDetailsDto[]> {
    const stepExecutions = await this.prisma.journeyStepExecution.findMany({
      where: {
        executionId,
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
      orderBy: { createdAt: "asc" },
    })

    return stepExecutions.map((se) => this.toWithDetailsDto(se))
  }

  /**
   * Update step execution
   */
  async update(
    stepExecutionId: string,
    data: UpdateStepExecutionData
  ): Promise<StepExecutionDto | null> {
    const stepExecution = await this.prisma.journeyStepExecution.update({
      where: { id: stepExecutionId },
      data: {
        ...(data.status !== undefined && { status: data.status }),
        ...(data.startedAt !== undefined && { startedAt: data.startedAt }),
        ...(data.completedAt !== undefined && { completedAt: data.completedAt }),
        ...(data.input !== undefined && { input: data.input as Prisma.InputJsonValue }),
        ...(data.output !== undefined && { output: data.output as Prisma.InputJsonValue }),
        ...(data.error !== undefined && { error: data.error }),
        ...(data.errorCode !== undefined && { errorCode: data.errorCode }),
        ...(data.retryCount !== undefined && { retryCount: data.retryCount }),
        ...(data.lastRetryAt !== undefined && { lastRetryAt: data.lastRetryAt }),
        ...(data.durationMs !== undefined && { durationMs: data.durationMs }),
      },
    })

    return this.toDto(stepExecution)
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
    return this.updateStatus(stepExecutionId, JourneyStepExecutionStatus.COMPLETED, {
      completedAt: new Date(),
      output,
      durationMs,
    })
  }

  /**
   * Mark step as failed (FAILED)
   */
  async markFailed(
    stepExecutionId: string,
    error: string,
    errorCode: string,
    durationMs?: number
  ): Promise<StepExecutionDto | null> {
    return this.updateStatus(stepExecutionId, JourneyStepExecutionStatus.FAILED, {
      completedAt: new Date(),
      error,
      errorCode,
      durationMs: durationMs ?? null,
    })
  }

  /**
   * Mark step as timed out (TIMED_OUT)
   */
  async markTimedOut(
    stepExecutionId: string,
    timeoutSeconds: number
  ): Promise<StepExecutionDto | null> {
    return this.updateStatus(stepExecutionId, JourneyStepExecutionStatus.TIMED_OUT, {
      completedAt: new Date(),
      error: `Step timed out after ${timeoutSeconds} seconds`,
      errorCode: "TIMEOUT",
    })
  }

  /**
   * Mark step as cancelled (CANCELLED)
   */
  async markCancelled(stepExecutionId: string, reason?: string): Promise<StepExecutionDto | null> {
    return this.updateStatus(stepExecutionId, JourneyStepExecutionStatus.CANCELLED, {
      completedAt: new Date(),
      error: reason || "Step cancelled",
      errorCode: "CANCELLED",
    })
  }

  /**
   * Mark step as skipped (SKIPPED)
   */
  async markSkipped(stepExecutionId: string, reason?: string): Promise<StepExecutionDto | null> {
    return this.updateStatus(stepExecutionId, JourneyStepExecutionStatus.SKIPPED, {
      completedAt: new Date(),
      error: reason || "Step skipped",
      errorCode: "SKIPPED",
    })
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

    return this.toDto(stepExecution)
  }

  /**
   * Soft delete step execution
   */
  async softDelete(stepExecutionId: string): Promise<boolean> {
    const result = await this.prisma.journeyStepExecution.update({
      where: { id: stepExecutionId },
      data: { deletedAt: new Date() },
    })

    return !!result
  }

  /**
   * Soft delete all step executions for a journey execution
   */
  async softDeleteByExecutionId(executionId: string): Promise<number> {
    const result = await this.prisma.journeyStepExecution.updateMany({
      where: {
        executionId,
        deletedAt: null,
      },
      data: { deletedAt: new Date() },
    })

    return result.count
  }

  /**
   * Get count of step executions by status for an execution
   */
  async getCountByStatus(executionId: string): Promise<Record<JourneyStepExecutionStatus, number>> {
    const counts = await this.prisma.journeyStepExecution.groupBy({
      by: ["status"],
      where: {
        executionId,
        deletedAt: null,
      },
      _count: true,
    })

    // Initialize all statuses to 0
    const result: Record<JourneyStepExecutionStatus, number> = {
      [JourneyStepExecutionStatus.PENDING]: 0,
      [JourneyStepExecutionStatus.RUNNING]: 0,
      [JourneyStepExecutionStatus.WAITING]: 0,
      [JourneyStepExecutionStatus.COMPLETED]: 0,
      [JourneyStepExecutionStatus.FAILED]: 0,
      [JourneyStepExecutionStatus.SKIPPED]: 0,
      [JourneyStepExecutionStatus.CANCELLED]: 0,
      [JourneyStepExecutionStatus.TIMED_OUT]: 0,
    }

    // Fill in actual counts
    for (const count of counts) {
      result[count.status] = count._count
    }

    return result
  }
}
