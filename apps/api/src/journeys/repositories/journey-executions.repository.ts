import { ConflictException, Injectable } from "@nestjs/common"
import {
  JourneyEventAction,
  JourneyExecution,
  JourneyExecutionStatus,
  Prisma,
} from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"
import { JourneyExecutionDto, JourneyExecutionWithDetailsDto } from "../dtos/journey-execution.dto"
import { JourneyEventsRepository } from "./journey-events.repository"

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

@Injectable()
export class JourneyExecutionsRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsRepository: JourneyEventsRepository
  ) {}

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

      await this.eventsRepository.create({
        action: JourneyEventAction.EXECUTION_STARTED,
        journeyId: execution.journeyId,
        executionId: execution.id,
        organizationId: execution.organizationId,
        userId: data.triggeredById,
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

    // Log terminal status changes
    if (status === JourneyExecutionStatus.COMPLETED) {
      await this.eventsRepository.create({
        action: JourneyEventAction.EXECUTION_COMPLETED,
        journeyId: execution.journeyId,
        executionId: execution.id,
        organizationId: execution.organizationId,
      })
    } else if (status === JourneyExecutionStatus.FAILED) {
      await this.eventsRepository.create({
        action: JourneyEventAction.EXECUTION_FAILED,
        journeyId: execution.journeyId,
        executionId: execution.id,
        organizationId: execution.organizationId,
        metadata: {
          error: additionalData?.error,
          errorCode: additionalData?.errorCode,
        },
      })
    }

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

  /**
   * Find execution with all data needed for email template rendering
   * Used by notification dispatch listener to populate template variables
   */
  async findExecutionWithTemplateData(executionId: string): Promise<{
    organizationId: string
    applicationId: string
    applicant: { firstName: string; lastName: string; email: string }
    jobPosting: {
      title: string
      department: { name: string } | null
      locations: Array<{
        city: { name: string } | null
        country: { name: string }
        isRemote: boolean
      }>
    } | null
    organization: { name: string } | null
    journey: { name: string; createdById: string }
    context: Record<string, unknown>
  } | null> {
    const execution = await this.prisma.journeyExecution.findFirst({
      where: { id: executionId, deletedAt: null },
      include: {
        application: {
          include: {
            applicant: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            jobPosting: {
              select: {
                title: true,
                department: {
                  select: {
                    name: true,
                  },
                },
                locations: {
                  where: { deletedAt: null },
                  select: {
                    city: { select: { name: true } },
                    country: { select: { name: true } },
                    isRemote: true,
                  },
                  take: 1, // Only need first location for template
                },
              },
            },
          },
        },
        journey: {
          select: {
            name: true,
            createdById: true,
            organization: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    })

    if (!execution) {
      return null
    }

    return {
      organizationId: execution.organizationId,
      applicationId: execution.applicationId,
      applicant: execution.application.applicant,
      jobPosting: execution.application.jobPosting,
      organization: execution.journey.organization,
      journey: { name: execution.journey.name, createdById: execution.journey.createdById },
      context: (execution.context as Record<string, unknown>) || {},
    }
  }
}
