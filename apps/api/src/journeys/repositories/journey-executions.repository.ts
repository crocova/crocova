import { ConflictException, Injectable } from "@nestjs/common"
import { JourneyExecution, JourneyExecutionStatus, Prisma } from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"
import {
  JourneyExecutionDto,
  JourneyExecutionSummaryDto,
  JourneyExecutionWithDetailsDto,
} from "../dtos/journey-execution.dto"

// Types for Prisma queries with relations
type ExecutionWithRelations = JourneyExecution & {
  journey?: { id: string; name: string; status: string }
  application?: { id: string; applicant: { firstName: string; lastName: string; email: string } }
  triggeredBy?: { id: string; name: string | null; email: string } | null
  stepExecutions?: Array<{
    id: string
    stepId: string
    status: string
    startedAt: Date | null
    completedAt: Date | null
    step: { name: string; type: string }
  }>
}

export interface CreateExecutionData {
  journeyId: string
  applicationId: string
  organizationId: string
  journeyVersion: number
  triggeredById?: string
  context?: Record<string, unknown>
}

export interface UpdateExecutionData {
  status?: JourneyExecutionStatus
  currentStepId?: string | null
  startedAt?: Date
  completedAt?: Date
  error?: string | null
  errorCode?: string | null
  context?: Record<string, unknown>
  retryCount?: number
}

export interface ExecutionListResult {
  data: JourneyExecutionSummaryDto[]
  total: number
}

@Injectable()
export class JourneyExecutionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Transform Prisma model to DTO
   */
  private toDto(execution: JourneyExecution): JourneyExecutionDto {
    return {
      id: execution.id,
      journeyId: execution.journeyId,
      applicationId: execution.applicationId,
      organizationId: execution.organizationId,
      status: execution.status,
      currentStepId: execution.currentStepId,
      journeyVersion: execution.journeyVersion,
      startedAt: execution.startedAt,
      completedAt: execution.completedAt,
      error: execution.error,
      errorCode: execution.errorCode,
      context: execution.context as Record<string, unknown>,
      retryCount: execution.retryCount,
      triggeredById: execution.triggeredById,
      createdAt: execution.createdAt,
      updatedAt: execution.updatedAt,
    }
  }

  /**
   * Transform to summary DTO
   */
  private toSummaryDto(execution: ExecutionWithRelations): JourneyExecutionSummaryDto {
    return {
      id: execution.id,
      journeyId: execution.journeyId,
      applicationId: execution.applicationId,
      status: execution.status,
      journeyVersion: execution.journeyVersion,
      startedAt: execution.startedAt,
      completedAt: execution.completedAt,
      error: execution.error,
      errorCode: execution.errorCode,
      createdAt: execution.createdAt,
      journeyName: execution.journey?.name,
      applicantName: execution.application?.applicant
        ? `${execution.application.applicant.firstName} ${execution.application.applicant.lastName}`
        : undefined,
    }
  }

  /**
   * Transform to detailed DTO
   */
  private toWithDetailsDto(execution: ExecutionWithRelations): JourneyExecutionWithDetailsDto {
    return {
      ...this.toDto(execution),
      journey: execution.journey
        ? {
            id: execution.journey.id,
            name: execution.journey.name,
            status: execution.journey.status,
          }
        : undefined,
      application: execution.application
        ? {
            id: execution.application.id,
            applicantName: `${execution.application.applicant.firstName} ${execution.application.applicant.lastName}`,
            applicantEmail: execution.application.applicant.email,
          }
        : undefined,
      triggeredBy: execution.triggeredBy
        ? {
            id: execution.triggeredBy.id,
            name: execution.triggeredBy.name,
            email: execution.triggeredBy.email,
          }
        : undefined,
      stepExecutions: execution.stepExecutions?.map((se) => ({
        id: se.id,
        stepId: se.stepId,
        stepName: se.step.name,
        stepType: se.step.type,
        status: se.status,
        startedAt: se.startedAt,
        completedAt: se.completedAt,
      })),
    }
  }

  /**
   * Create a new journey execution
   * @throws ConflictException if an active execution already exists (DB unique constraint)
   */
  async create(data: CreateExecutionData): Promise<JourneyExecutionDto> {
    try {
      const execution = await this.prisma.journeyExecution.create({
        data: {
          journeyId: data.journeyId,
          applicationId: data.applicationId,
          organizationId: data.organizationId,
          journeyVersion: data.journeyVersion,
          triggeredById: data.triggeredById,
          context: (data.context || {}) as Prisma.InputJsonValue,
          status: JourneyExecutionStatus.PENDING,
        },
      })

      return this.toDto(execution)
    } catch (error: unknown) {
      // Handle unique constraint violation from partial index
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException(
          `An active execution already exists for journey ${data.journeyId} and application ${data.applicationId}`
        )
      }
      throw error
    }
  }

  /**
   * Find execution by ID
   */
  async findById(executionId: string): Promise<JourneyExecutionDto | null> {
    const execution = await this.prisma.journeyExecution.findFirst({
      where: {
        id: executionId,
        deletedAt: null,
      },
    })

    return execution ? this.toDto(execution) : null
  }

  /**
   * Find execution by ID with full details
   */
  async findByIdWithDetails(executionId: string): Promise<JourneyExecutionWithDetailsDto | null> {
    const execution = await this.prisma.journeyExecution.findFirst({
      where: {
        id: executionId,
        deletedAt: null,
      },
      include: {
        journey: {
          select: { id: true, name: true, status: true },
        },
        application: {
          select: {
            id: true,
            applicant: {
              select: { firstName: true, lastName: true, email: true },
            },
          },
        },
        triggeredBy: {
          select: { id: true, name: true, email: true },
        },
        stepExecutions: {
          where: { deletedAt: null },
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            stepId: true,
            status: true,
            startedAt: true,
            completedAt: true,
            step: { select: { name: true, type: true } },
          },
        },
      },
    })

    return execution ? this.toWithDetailsDto(execution) : null
  }

  /**
   * Find existing execution for journey + application
   * Used to prevent duplicate executions
   */
  async findByJourneyAndApplication(
    journeyId: string,
    applicationId: string
  ): Promise<JourneyExecutionDto | null> {
    const execution = await this.prisma.journeyExecution.findFirst({
      where: {
        journeyId,
        applicationId,
        deletedAt: null,
      },
    })

    return execution ? this.toDto(execution) : null
  }

  /**
   * Find executions for a journey
   */
  async findByJourneyId(
    journeyId: string,
    options?: {
      status?: JourneyExecutionStatus
      limit?: number
      offset?: number
    }
  ): Promise<ExecutionListResult> {
    const where: Prisma.JourneyExecutionWhereInput = {
      journeyId,
      deletedAt: null,
      ...(options?.status && { status: options.status }),
    }

    const [executions, total] = await Promise.all([
      this.prisma.journeyExecution.findMany({
        where,
        include: {
          journey: { select: { id: true, name: true, status: true } },
          application: {
            select: {
              id: true,
              applicant: { select: { firstName: true, lastName: true, email: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: options?.limit ?? 50,
        skip: options?.offset ?? 0,
      }),
      this.prisma.journeyExecution.count({ where }),
    ])

    return {
      data: executions.map((e) => this.toSummaryDto(e)),
      total,
    }
  }

  /**
   * Find executions for an application
   */
  async findByApplicationId(
    applicationId: string,
    options?: {
      status?: JourneyExecutionStatus
      limit?: number
      offset?: number
    }
  ): Promise<ExecutionListResult> {
    const where: Prisma.JourneyExecutionWhereInput = {
      applicationId,
      deletedAt: null,
      ...(options?.status && { status: options.status }),
    }

    const [executions, total] = await Promise.all([
      this.prisma.journeyExecution.findMany({
        where,
        include: {
          journey: { select: { id: true, name: true, status: true } },
          application: {
            select: {
              id: true,
              applicant: { select: { firstName: true, lastName: true, email: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: options?.limit ?? 50,
        skip: options?.offset ?? 0,
      }),
      this.prisma.journeyExecution.count({ where }),
    ])

    return {
      data: executions.map((e) => this.toSummaryDto(e)),
      total,
    }
  }

  /**
   * Find executions for an organization
   */
  async findByOrganizationId(
    organizationId: string,
    options?: {
      journeyId?: string
      status?: JourneyExecutionStatus
      limit?: number
      offset?: number
    }
  ): Promise<ExecutionListResult> {
    const where: Prisma.JourneyExecutionWhereInput = {
      organizationId,
      deletedAt: null,
      ...(options?.journeyId && { journeyId: options.journeyId }),
      ...(options?.status && { status: options.status }),
    }

    const [executions, total] = await Promise.all([
      this.prisma.journeyExecution.findMany({
        where,
        include: {
          journey: { select: { id: true, name: true, status: true } },
          application: {
            select: {
              id: true,
              applicant: { select: { firstName: true, lastName: true, email: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: options?.limit ?? 50,
        skip: options?.offset ?? 0,
      }),
      this.prisma.journeyExecution.count({ where }),
    ])

    return {
      data: executions.map((e) => this.toSummaryDto(e)),
      total,
    }
  }

  /**
   * Update execution
   */
  async update(
    executionId: string,
    data: UpdateExecutionData
  ): Promise<JourneyExecutionDto | null> {
    const execution = await this.prisma.journeyExecution.update({
      where: { id: executionId },
      data: {
        ...(data.status !== undefined && { status: data.status }),
        ...(data.currentStepId !== undefined && { currentStepId: data.currentStepId }),
        ...(data.startedAt !== undefined && { startedAt: data.startedAt }),
        ...(data.completedAt !== undefined && { completedAt: data.completedAt }),
        ...(data.error !== undefined && { error: data.error }),
        ...(data.errorCode !== undefined && { errorCode: data.errorCode }),
        ...(data.context !== undefined && { context: data.context as Prisma.InputJsonValue }),
        ...(data.retryCount !== undefined && { retryCount: data.retryCount }),
      },
    })

    return this.toDto(execution)
  }

  /**
   * Update execution status
   */
  async updateStatus(
    executionId: string,
    status: JourneyExecutionStatus,
    additionalData?: {
      currentStepId?: string | null
      startedAt?: Date
      completedAt?: Date
      error?: string | null
      errorCode?: string | null
    }
  ): Promise<JourneyExecutionDto | null> {
    const execution = await this.prisma.journeyExecution.update({
      where: { id: executionId },
      data: {
        status,
        ...additionalData,
      },
    })

    return this.toDto(execution)
  }

  /**
   * Update execution context
   */
  async updateContext(
    executionId: string,
    context: Record<string, unknown>
  ): Promise<JourneyExecutionDto | null> {
    const execution = await this.prisma.journeyExecution.update({
      where: { id: executionId },
      data: { context: context as Prisma.InputJsonValue },
    })

    return this.toDto(execution)
  }

  /**
   * Increment retry count
   */
  async incrementRetryCount(executionId: string): Promise<JourneyExecutionDto | null> {
    const execution = await this.prisma.journeyExecution.update({
      where: { id: executionId },
      data: {
        retryCount: { increment: 1 },
      },
    })

    return this.toDto(execution)
  }

  /**
   * Soft delete execution
   */
  async softDelete(executionId: string): Promise<boolean> {
    const result = await this.prisma.journeyExecution.update({
      where: { id: executionId },
      data: { deletedAt: new Date() },
    })

    return !!result
  }

  /**
   * Get organization ID for an execution
   */
  async getOrganizationId(executionId: string): Promise<string | null> {
    const execution = await this.prisma.journeyExecution.findFirst({
      where: { id: executionId, deletedAt: null },
      select: { organizationId: true },
    })

    return execution?.organizationId ?? null
  }

  /**
   * Check if there's an active (non-terminal) execution for journey + application
   */
  async hasActiveExecution(journeyId: string, applicationId: string): Promise<boolean> {
    const activeStatuses: JourneyExecutionStatus[] = [
      JourneyExecutionStatus.PENDING,
      JourneyExecutionStatus.RUNNING,
      JourneyExecutionStatus.PAUSED,
    ]

    const count = await this.prisma.journeyExecution.count({
      where: {
        journeyId,
        applicationId,
        status: { in: activeStatuses },
        deletedAt: null,
      },
    })

    return count > 0
  }

  /**
   * Find executions by status (for orphan recovery)
   */
  async findByStatus(statuses: JourneyExecutionStatus[]): Promise<JourneyExecutionDto[]> {
    const executions = await this.prisma.journeyExecution.findMany({
      where: {
        status: { in: statuses },
        deletedAt: null,
      },
      orderBy: { createdAt: "asc" },
    })

    return executions.map((e) => this.toDto(e))
  }
}
