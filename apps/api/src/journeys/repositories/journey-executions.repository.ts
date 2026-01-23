import { ConflictException, Injectable } from "@nestjs/common"
import {
  JourneyEventAction,
  JourneyExecution,
  JourneyExecutionStatus,
  JourneyStepExecutionStatus,
  JourneyStepType,
  JourneyTriggerType,
  Prisma,
} from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"
import {
  JourneyExecutionDto,
  JourneyExecutionForKanbanDto,
  JourneyExecutionsResponseDto,
  JourneyExecutionWithDetailsDto,
  JourneyStepSummaryDto,
} from "../dtos/journey-execution.dto"
import { JourneyEventsRepository } from "./journey-events.repository"

function extractTypedField<T>(
  obj: Record<string, unknown>,
  key: string,
  type: "string" | "number" | "boolean"
): T | undefined {
  const value = obj[key]
  if (type === "string" && typeof value === "string") return value as T
  if (type === "number" && typeof value === "number") return value as T
  if (type === "boolean" && typeof value === "boolean") return value as T
  return undefined
}

function extractArrayField<T>(obj: Record<string, unknown>, key: string): T[] | undefined {
  const value = obj[key]
  return Array.isArray(value) ? value : undefined
}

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

// Application data needed for step execution context
export type ApplicationForExecution = {
  id: string
  applicantId: string
  jobPostingId: string
  organizationId: string
  status: string
  resumeUrl: string | null
  evaluationData: unknown // formResponses
}

// Execution with application data for step context building
export type ExecutionWithApplication = JourneyExecution & {
  application: ApplicationForExecution
}

export interface CreateExecutionData {
  journeyId: string
  applicationId: string
  organizationId: string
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

export interface OrphanedExecutionWithStepDetails {
  id: string
  journeyId: string
  status: JourneyExecutionStatus
  currentStepId: string | null
  context: Record<string, unknown>
  startedAt: Date | null
  createdAt: Date
  stepExecutions: Array<{
    id: string
    stepId: string
    status: JourneyStepExecutionStatus
    retryCount: number
    lastRetryAt: Date | null
    startedAt: Date | null
    step: {
      id: string
      name: string
      maxRetries: number
      orderIndex: string
    }
  }>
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
   * Find execution by ID with application data for step execution context
   * Returns application fields needed by executors (resumeUrl, formResponses, etc.)
   */
  async findByIdWithApplication(executionId: string): Promise<ExecutionWithApplication | null> {
    const execution = await this.prisma.journeyExecution.findFirst({
      where: {
        id: executionId,
        deletedAt: null,
      },
      include: {
        application: {
          select: {
            id: true,
            applicantId: true,
            jobPostingId: true,
            organizationId: true,
            status: true,
            resumeUrl: true,
            evaluationData: true,
          },
        },
      },
    })

    if (!execution || !execution.application) {
      return null
    }

    return execution as ExecutionWithApplication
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
   * Find orphaned executions with their step execution details
   * Used for comprehensive orphan recovery that considers step-level state
   *
   * Returns executions that are RUNNING or PENDING, along with their step executions
   * to detect:
   * - WAITING steps (async callbacks, manual approval, human review)
   * - PENDING steps with retryCount > 0 (lost retry timers)
   */
  async findOrphanedExecutionsWithStepDetails(): Promise<OrphanedExecutionWithStepDetails[]> {
    const executions = await this.prisma.journeyExecution.findMany({
      where: {
        status: { in: [JourneyExecutionStatus.RUNNING, JourneyExecutionStatus.PENDING] },
        deletedAt: null,
      },
      include: {
        stepExecutions: {
          where: { deletedAt: null },
          select: {
            id: true,
            stepId: true,
            status: true,
            retryCount: true,
            lastRetryAt: true,
            startedAt: true,
            step: {
              select: {
                id: true,
                name: true,
                maxRetries: true,
                orderIndex: true,
              },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "asc" },
    })

    return executions.map((e) => ({
      id: e.id,
      journeyId: e.journeyId,
      status: e.status,
      currentStepId: e.currentStepId,
      context: (e.context as Record<string, unknown>) || {},
      startedAt: e.startedAt,
      createdAt: e.createdAt,
      stepExecutions: e.stepExecutions.map((se) => ({
        id: se.id,
        stepId: se.stepId,
        status: se.status,
        retryCount: se.retryCount,
        lastRetryAt: se.lastRetryAt,
        startedAt: se.startedAt,
        step: {
          id: se.step.id,
          name: se.step.name,
          maxRetries: se.step.maxRetries,
          orderIndex: se.step.orderIndex,
        },
      })),
    }))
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

  /**
   * Get all executions for a journey formatted for kanban display
   */
  async getExecutionsForKanban(
    journeyId: string,
    organizationId: string
  ): Promise<JourneyExecutionsResponseDto> {
    // Get journey with steps and trigger data
    const journey = await this.prisma.journey.findFirst({
      where: {
        id: journeyId,
        organizationId,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        triggerType: true,
        triggerConfig: true,
        jobPostings: {
          where: { deletedAt: null },
          select: { id: true },
        },
        steps: {
          where: { deletedAt: null },
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            name: true,
            type: true,
            orderIndex: true,
            isEnabled: true,
            isTriggerStep: true,
            config: true,
            notifications: {
              where: { deletedAt: null },
              select: {
                id: true,
                channel: true,
                triggerOn: true,
                isEnabled: true,
                config: true,
              },
            },
          },
        },
      },
    })

    if (!journey) {
      return {
        journeyId,
        journeyName: "",
        triggerType: JourneyTriggerType.APPLICATION_RECEIVED,
        jobPostingsCount: 0,
        triggerNotifications: [],
        steps: [],
        executions: [],
        totalCount: 0,
      }
    }

    // Get job postings count from relation
    const jobPostingsCount = journey.jobPostings?.length ?? 0

    // Separate trigger step from regular steps
    const triggerStep = journey.steps.find((s) => s.isTriggerStep)
    const regularSteps = journey.steps.filter((s) => !s.isTriggerStep)

    // Extract trigger notifications from trigger step
    const triggerNotifications = (triggerStep?.notifications ?? []).map((n) => ({
      id: n.id,
      channel: n.channel,
      triggerOn: n.triggerOn,
      isEnabled: n.isEnabled,
      config: (n.config as Record<string, unknown>) || {},
    }))

    // Transform regular steps to DTO (exclude trigger step)
    const steps: JourneyStepSummaryDto[] = regularSteps.map((step) => ({
      id: step.id,
      name: step.name,
      type: step.type,
      orderIndex: step.orderIndex,
      isEnabled: step.isEnabled,
      requiresApproval: (step.config as Record<string, unknown>)?.requiresApproval === true,
      notifications: step.notifications.map((n) => ({
        id: n.id,
        channel: n.channel,
        triggerOn: n.triggerOn,
        isEnabled: n.isEnabled,
        config: (n.config as Record<string, unknown>) || {},
      })),
    }))

    // Get all executions with their current step execution
    const executions = await this.prisma.journeyExecution.findMany({
      where: {
        journeyId,
        organizationId,
        deletedAt: null,
      },
      include: {
        application: {
          select: {
            id: true,
            resumeUrl: true,
            resumeFileName: true,
            applicant: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        stepExecutions: {
          where: { deletedAt: null },
          orderBy: { createdAt: "desc" },
          take: 1, // Get the most recent step execution
          select: {
            id: true,
            stepId: true,
            status: true,
            startedAt: true,
            output: true,
            step: {
              select: {
                type: true,
                config: true,
              },
            },
            approvalDecisions: {
              select: {
                decision: true,
                approvalType: true,
                decidedAt: true,
                notes: true,
                decidedBy: {
                  select: {
                    name: true,
                    email: true,
                  },
                },
              },
              orderBy: { decidedAt: "desc" },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    // Transform executions to kanban DTOs
    const kanbanExecutions: JourneyExecutionForKanbanDto[] = executions.map((exec) => {
      // Type assertion for included relations
      const execWithRelations = exec as typeof exec & {
        application: {
          id: string
          resumeUrl: string | null
          resumeFileName: string | null
          applicant: { firstName: string; lastName: string; email: string }
        }
        stepExecutions: Array<{
          stepId: string
          status: JourneyStepExecutionStatus
          startedAt: Date | null
          output: unknown
          step: { type: JourneyStepType; config: unknown }
          approvalDecisions: Array<{
            decision: "APPROVED" | "REJECTED"
            approvalType: "MANUAL_EXECUTION" | "HUMAN_REVIEW"
            decidedAt: Date
            notes: string | null
            decidedBy: { name: string; email: string }
          }>
        }>
      }
      const currentStepExec = execWithRelations.stepExecutions?.[0]
      const stepConfig = (currentStepExec?.step?.config as Record<string, unknown>) || {}
      const stepOutput = (currentStepExec?.output as Record<string, unknown>) || {}

      // Determine execution status - use step execution status if available
      // If execution is completed/failed but no step execution, use the execution's final state
      let status: JourneyStepExecutionStatus
      if (currentStepExec) {
        status = currentStepExec.status
      } else if (exec.status === JourneyExecutionStatus.COMPLETED) {
        status = JourneyStepExecutionStatus.COMPLETED
      } else if (exec.status === JourneyExecutionStatus.FAILED) {
        status = JourneyStepExecutionStatus.FAILED
      } else {
        status = JourneyStepExecutionStatus.PENDING
      }

      // Build approval decision data if available
      const approvalDecisionData = currentStepExec?.approvalDecisions?.[0]
      const approvalDecision = approvalDecisionData
        ? {
            decision: approvalDecisionData.decision,
            approvalType: approvalDecisionData.approvalType,
            decidedAt: approvalDecisionData.decidedAt.toISOString(),
            decidedByName: approvalDecisionData.decidedBy.name,
            decidedByEmail: approvalDecisionData.decidedBy.email,
            notes: approvalDecisionData.notes || undefined,
          }
        : undefined

      return {
        id: exec.id,
        applicationId: exec.applicationId,
        applicantName: `${execWithRelations.application.applicant.firstName} ${execWithRelations.application.applicant.lastName}`,
        applicantEmail: execWithRelations.application.applicant.email,
        applicantAvatarUrl: undefined, // Applicant model doesn't have avatarUrl
        currentStepId: currentStepExec?.stepId || exec.currentStepId || "",
        currentStepType: (currentStepExec?.step?.type ||
          JourneyStepType.ANALYZE_CV) as JourneyStepType,
        status,
        requiresApproval: stepConfig.requiresApproval === true,
        stepOutput:
          Object.keys(stepOutput).length > 0
            ? {
                // Base fields
                duration: extractTypedField<number>(stepOutput, "duration", "number"),
                scheduledAt: extractTypedField<string>(stepOutput, "scheduledAt", "string"),
                // CV Analysis specific fields
                criteriaScores: extractArrayField(stepOutput, "criteriaScores"),
                summary: extractTypedField<string>(stepOutput, "summary", "string"),
                strengths: extractArrayField(stepOutput, "strengths"),
                concerns: extractArrayField(stepOutput, "concerns"),
                promptUsed: extractTypedField<string>(stepOutput, "promptUsed", "string"),
                modelUsed: extractTypedField<string>(stepOutput, "modelUsed", "string"),
                analyzedAt: extractTypedField<string>(stepOutput, "analyzedAt", "string"),
                durationMs: extractTypedField<number>(stepOutput, "durationMs", "number"),
                // Human review field
                requiresHumanReview: extractTypedField<boolean>(
                  stepOutput,
                  "requiresHumanReview",
                  "boolean"
                ),
                // Approval decision data (from most recent approval decision)
                approvalDecision,
              }
            : undefined,
        startedAt: currentStepExec?.startedAt || undefined,
        createdAt: exec.createdAt,
        resumeUrl: execWithRelations.application.resumeUrl || undefined,
        resumeFileName: execWithRelations.application.resumeFileName || undefined,
        // Human review field for UI decision logic
        requiresHumanReview: stepOutput.requiresHumanReview === true,
      }
    })

    return {
      journeyId: journey.id,
      journeyName: journey.name,
      triggerType: journey.triggerType,
      jobPostingsCount,
      triggerNotifications,
      steps,
      executions: kanbanExecutions,
      totalCount: executions.length,
    }
  }

  /**
   * Get job posting context for CV analysis
   * Used by AnalyzeCVExecutor to provide job context to AI analysis
   */
  async getJobPostingContextForAnalysis(applicationId: string): Promise<{
    title: string
    description: string
    departmentName?: string
    locations?: string[]
  } | null> {
    const application = await this.prisma.application.findFirst({
      where: { id: applicationId, deletedAt: null },
      include: {
        jobPosting: {
          include: {
            department: { select: { name: true } },
            locations: {
              where: { deletedAt: null },
              include: {
                city: { select: { name: true } },
                country: { select: { name: true } },
              },
            },
          },
        },
      },
    })

    if (!application?.jobPosting) return null

    const posting = application.jobPosting
    return {
      title: posting.title,
      description: posting.description,
      departmentName: posting.department?.name ?? undefined,
      locations: posting.locations.map((l) => {
        const cityName = l.city?.name ?? ""
        const countryName = l.country?.name ?? ""
        const locationStr = cityName ? `${cityName}, ${countryName}` : countryName
        return l.isRemote ? `${locationStr} (Remote)` : locationStr
      }),
    }
  }

  /**
   * Get applicant info for an application
   * Used by ScheduleInterviewExecutor to get candidate contact details
   */
  async getApplicantInfo(applicationId: string): Promise<{
    firstName: string
    lastName: string
    email: string
    phone: string | null
  } | null> {
    const application = await this.prisma.application.findFirst({
      where: { id: applicationId, deletedAt: null },
      include: {
        applicant: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
      },
    })

    if (!application?.applicant) return null

    return application.applicant
  }

  /**
   * Get resume info for an execution
   */
  async getResumeInfo(
    executionId: string,
    journeyId: string,
    organizationId: string
  ): Promise<{ resumeUrl: string | null; resumeFileName: string | null } | null> {
    const execution = await this.prisma.journeyExecution.findFirst({
      where: {
        id: executionId,
        journeyId,
        organizationId,
        deletedAt: null,
      },
      select: {
        application: {
          select: {
            resumeUrl: true,
            resumeFileName: true,
          },
        },
      },
    })

    if (!execution?.application) {
      return null
    }

    return {
      resumeUrl: execution.application.resumeUrl,
      resumeFileName: execution.application.resumeFileName,
    }
  }

  /**
   * Get the email sender account ID from the SCHEDULE_INTERVIEW step configuration
   * that created the specified interview. Handles multiple SCHEDULE_INTERVIEW steps
   * in a journey by matching the interviewId in the step execution output.
   */
  async getScheduleInterviewStepConfig(
    executionId: string,
    interviewId?: string
  ): Promise<{ emailSenderAccountId?: string } | null> {
    // Find step executions for this journey execution that are SCHEDULE_INTERVIEW type
    const stepExecutions = await this.prisma.journeyStepExecution.findMany({
      where: {
        executionId,
        step: { type: "SCHEDULE_INTERVIEW" },
      },
      include: {
        step: {
          select: { config: true },
        },
      },
    })

    if (stepExecutions.length === 0) {
      return null
    }

    // If we have an interviewId, find the step execution that created this interview
    if (interviewId) {
      for (const stepExec of stepExecutions) {
        const output = stepExec.output as Record<string, unknown> | null
        if (output?.interviewId === interviewId) {
          const stepConfig = stepExec.step.config as Record<string, unknown> | null
          return {
            emailSenderAccountId: stepConfig?.emailSenderAccountId as string | undefined,
          }
        }
      }
    }

    // Fallback: return config from the first step execution (for backward compatibility)
    const stepConfig = stepExecutions[0].step.config as Record<string, unknown> | null
    return {
      emailSenderAccountId: stepConfig?.emailSenderAccountId as string | undefined,
    }
  }
}
