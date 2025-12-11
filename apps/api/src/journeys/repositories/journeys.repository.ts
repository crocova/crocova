import { Injectable } from "@nestjs/common"
import {
  Journey,
  JourneyExecutionStatus,
  JourneyJobPosting,
  JourneyNotificationChannel,
  JourneyStatus,
  JourneyStep,
  JourneyStepNotification,
  JourneyStepType,
  JourneyTriggerNotification,
  JourneyTriggerType,
  NotificationTriggerCondition,
  Prisma,
} from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  JourneyNotificationDto,
  JourneyStepNotificationDto,
} from "../dtos/journey-notification.dto"
import { JourneyQueryDto } from "../dtos/journey-query.dto"
import { JourneyStepDto, JourneyStepWithNotificationsDto } from "../dtos/journey-step.dto"
import {
  JourneyDto,
  JourneyJobPostingListDto,
  JourneyJobPostingSummaryDto,
  JourneySummaryDto,
  JourneyWithDetailsDto,
} from "../dtos/journey.dto"
import {
  generateFirstIndex,
  generateIndexBetween,
  generateSequentialIndices,
} from "../utils/fractional-index.util"

// Types for Prisma queries with relations
type JourneyWithRelations = Journey & {
  createdBy?: { id: string; name: string | null; email: string; image: string | null }
  updatedBy?: { id: string; name: string | null; email: string; image: string | null } | null
  steps?: Array<
    JourneyStep & {
      notifications?: JourneyStepNotification[]
    }
  >
  triggerNotifications?: JourneyTriggerNotification[]
  jobPostings?: Array<
    JourneyJobPosting & {
      jobPosting: { id: string; title: string; status: string }
    }
  >
  _count?: {
    executions?: number
    steps?: number
  }
}

type StepWithNotifications = JourneyStep & {
  notifications?: JourneyStepNotification[]
}

// Type for summary query with related data
type JourneyWithSummaryRelations = Journey & {
  _count?: {
    steps?: number
    executions?: number
  }
  steps?: Array<{
    _count?: { notifications: number }
  }>
  triggerNotifications?: { id: string }[]
  jobPostings?: Array<{
    jobPosting: { id: string; title: string }
  }>
}

export interface JourneyListResult {
  data: JourneySummaryDto[]
  total: number
}

export interface CreateJourneyData {
  organizationId: string
  name: string
  description?: string
  triggerType: JourneyTriggerType
  triggerConfig?: Record<string, unknown>
  createdById: string
  steps?: Array<{
    name: string
    type: JourneyStepType
    isEnabled?: boolean
    config?: Record<string, unknown>
    timeoutSeconds?: number
    maxRetries?: number
    retryDelayMs?: number
    notifications?: Array<{
      channel: JourneyNotificationChannel
      triggerOn?: NotificationTriggerCondition
      isEnabled?: boolean
      config: Record<string, unknown>
    }>
  }>
  triggerNotifications?: Array<{
    channel: JourneyNotificationChannel
    triggerOn?: NotificationTriggerCondition
    isEnabled?: boolean
    config: Record<string, unknown>
  }>
  jobPostingIds?: string[]
}

export interface AddStepData {
  name: string
  type: JourneyStepType
  isEnabled?: boolean
  config?: Record<string, unknown>
  timeoutSeconds?: number
  maxRetries?: number
  retryDelayMs?: number
  afterStepId?: string | null
  notifications?: Array<{
    channel: JourneyNotificationChannel
    triggerOn?: NotificationTriggerCondition
    isEnabled?: boolean
    config: Record<string, unknown>
  }>
}

@Injectable()
export class JourneysRepository {
  constructor(private readonly prisma: PrismaService) {}

  // DTO transformation methods
  private toDto(journey: Journey): JourneyDto {
    return plainToInstance(
      JourneyDto,
      {
        ...journey,
        triggerConfig: journey.triggerConfig as Record<string, unknown>,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toSummaryDto(journey: JourneyWithSummaryRelations): JourneySummaryDto {
    // Count notifications from steps + trigger notifications
    const stepNotificationCount =
      journey.steps?.reduce((sum, step) => sum + (step._count?.notifications ?? 0), 0) ?? 0
    const triggerNotificationCount = journey.triggerNotifications?.length ?? 0
    const totalNotificationCount = stepNotificationCount + triggerNotificationCount

    // Map job postings
    const jobPostings =
      journey.jobPostings?.map((jp) =>
        plainToInstance(
          JourneyJobPostingListDto,
          { id: jp.jobPosting.id, title: jp.jobPosting.title },
          { excludeExtraneousValues: true }
        )
      ) ?? []

    return plainToInstance(
      JourneySummaryDto,
      {
        ...journey,
        stepCount: journey._count?.steps ?? 0,
        notificationCount: totalNotificationCount,
        activeExecutionCount: journey._count?.executions ?? 0,
        jobPostings,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithDetailsDto(journey: JourneyWithRelations): JourneyWithDetailsDto {
    const steps = (journey.steps ?? [])
      .sort((a, b) => a.orderIndex.localeCompare(b.orderIndex))
      .map((step) => this.toStepWithNotificationsDto(step))

    const triggerNotifications = (journey.triggerNotifications ?? []).map((n) =>
      this.toTriggerNotificationDto(n)
    )

    const jobPostings = (journey.jobPostings ?? []).map((jp) =>
      plainToInstance(
        JourneyJobPostingSummaryDto,
        {
          id: jp.jobPosting.id,
          title: jp.jobPosting.title,
          status: jp.jobPosting.status,
        },
        { excludeExtraneousValues: true }
      )
    )

    return plainToInstance(
      JourneyWithDetailsDto,
      {
        ...journey,
        triggerConfig: journey.triggerConfig as Record<string, unknown>,
        createdBy: journey.createdBy
          ? plainToInstance(UserSummaryDto, journey.createdBy, { excludeExtraneousValues: true })
          : undefined,
        updatedBy: journey.updatedBy
          ? plainToInstance(UserSummaryDto, journey.updatedBy, { excludeExtraneousValues: true })
          : null,
        steps,
        triggerNotifications,
        jobPostings,
        executionCount: journey._count?.executions ?? 0,
        activeExecutionCount: 0, // Will be computed if needed
      },
      { excludeExtraneousValues: true }
    )
  }

  private toStepDto(step: JourneyStep): JourneyStepDto {
    return plainToInstance(
      JourneyStepDto,
      {
        ...step,
        config: step.config as Record<string, unknown>,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toStepWithNotificationsDto(step: StepWithNotifications): JourneyStepWithNotificationsDto {
    const notifications = (step.notifications ?? []).map((n) => this.toStepNotificationDto(n))

    return plainToInstance(
      JourneyStepWithNotificationsDto,
      {
        ...step,
        config: step.config as Record<string, unknown>,
        notifications,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toStepNotificationDto(notification: JourneyStepNotification): JourneyStepNotificationDto {
    return plainToInstance(
      JourneyStepNotificationDto,
      {
        ...notification,
        config: notification.config as Record<string, unknown>,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toTriggerNotificationDto(
    notification: JourneyTriggerNotification
  ): JourneyNotificationDto {
    return plainToInstance(
      JourneyNotificationDto,
      {
        ...notification,
        config: notification.config as Record<string, unknown>,
      },
      { excludeExtraneousValues: true }
    )
  }

  // Query methods
  async findById(journeyId: string): Promise<JourneyWithDetailsDto | null> {
    const journey = await this.prisma.journey.findUnique({
      where: { id: journeyId, deletedAt: null },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, image: true },
        },
        updatedBy: {
          select: { id: true, name: true, email: true, image: true },
        },
        steps: {
          where: { deletedAt: null },
          orderBy: { orderIndex: "asc" },
          include: {
            notifications: {
              where: { deletedAt: null },
            },
          },
        },
        triggerNotifications: {
          where: { deletedAt: null },
        },
        jobPostings: {
          include: {
            jobPosting: {
              select: { id: true, title: true, status: true },
            },
          },
        },
        _count: {
          select: { executions: true },
        },
      },
    })

    return journey ? this.toWithDetailsDto(journey) : null
  }

  async findByName(organizationId: string, name: string): Promise<JourneyDto | null> {
    const journey = await this.prisma.journey.findFirst({
      where: {
        organizationId,
        name,
        deletedAt: null,
      },
    })

    return journey ? this.toDto(journey) : null
  }

  async findAll(organizationId: string, query: JourneyQueryDto): Promise<JourneyListResult> {
    const {
      page = 1,
      limit = 20,
      search,
      status,
      triggerType,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = query

    const where: Prisma.JourneyWhereInput = {
      organizationId,
      deletedAt: null,
      ...(status && { status }),
      ...(triggerType && { triggerType }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
    }

    const [journeys, total] = await Promise.all([
      this.prisma.journey.findMany({
        where,
        include: {
          _count: {
            select: { steps: true, executions: true },
          },
          steps: {
            select: {
              _count: { select: { notifications: true } },
            },
          },
          triggerNotifications: {
            select: { id: true },
          },
          jobPostings: {
            select: {
              jobPosting: {
                select: { id: true, title: true },
              },
            },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.journey.count({ where }),
    ])

    return {
      data: journeys.map((j) => this.toSummaryDto(j)),
      total,
    }
  }

  // Create journey with steps and notifications in a transaction
  async create(data: CreateJourneyData): Promise<JourneyDto> {
    const journey = await this.prisma.$transaction(async (tx) => {
      // Create the journey
      const created = await tx.journey.create({
        data: {
          organizationId: data.organizationId,
          name: data.name,
          description: data.description ?? null,
          triggerType: data.triggerType,
          triggerConfig: (data.triggerConfig ?? {}) as Prisma.InputJsonValue,
          createdById: data.createdById,
        },
      })

      // Create steps with fractional indices
      if (data.steps && data.steps.length > 0) {
        const indices = generateSequentialIndices(data.steps.length)

        for (let i = 0; i < data.steps.length; i++) {
          const stepData = data.steps[i]
          const step = await tx.journeyStep.create({
            data: {
              journeyId: created.id,
              name: stepData.name,
              type: stepData.type,
              isEnabled: stepData.isEnabled ?? true,
              config: (stepData.config ?? {}) as Prisma.InputJsonValue,
              orderIndex: indices[i],
              timeoutSeconds: stepData.timeoutSeconds ?? null,
              maxRetries: stepData.maxRetries ?? 0,
              retryDelayMs: stepData.retryDelayMs ?? 1000,
            },
          })

          // Create step notifications
          if (stepData.notifications && stepData.notifications.length > 0) {
            await tx.journeyStepNotification.createMany({
              data: stepData.notifications.map((n) => ({
                stepId: step.id,
                channel: n.channel,
                triggerOn: n.triggerOn ?? NotificationTriggerCondition.ALWAYS,
                isEnabled: n.isEnabled ?? true,
                config: n.config as Prisma.InputJsonValue,
              })),
            })
          }
        }
      }

      // Create trigger notifications
      if (data.triggerNotifications && data.triggerNotifications.length > 0) {
        await tx.journeyTriggerNotification.createMany({
          data: data.triggerNotifications.map((n) => ({
            journeyId: created.id,
            channel: n.channel,
            triggerOn: n.triggerOn ?? NotificationTriggerCondition.ALWAYS,
            isEnabled: n.isEnabled ?? true,
            config: n.config as Prisma.InputJsonValue,
          })),
        })
      }

      // Link job postings
      if (data.jobPostingIds && data.jobPostingIds.length > 0) {
        await tx.journeyJobPosting.createMany({
          data: data.jobPostingIds.map((jpId) => ({
            journeyId: created.id,
            jobPostingId: jpId,
          })),
        })
      }

      return created
    })

    return this.toDto(journey)
  }

  // Update journey metadata
  async update(
    journeyId: string,
    data: {
      name?: string
      description?: string | null
      triggerType?: JourneyTriggerType
      triggerConfig?: Record<string, unknown>
    },
    updatedById: string
  ): Promise<JourneyDto> {
    const journey = await this.prisma.journey.update({
      where: { id: journeyId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.triggerType !== undefined && { triggerType: data.triggerType }),
        ...(data.triggerConfig !== undefined && {
          triggerConfig: data.triggerConfig as Prisma.InputJsonValue,
        }),
        updatedById,
      },
    })

    return this.toDto(journey)
  }

  // Update journey status
  async updateStatus(
    journeyId: string,
    status: JourneyStatus,
    updatedById: string
  ): Promise<JourneyDto> {
    const journey = await this.prisma.journey.update({
      where: { id: journeyId },
      data: {
        status,
        updatedById,
        // Increment version when activating
        ...(status === JourneyStatus.ACTIVE && { version: { increment: 1 } }),
      },
    })

    return this.toDto(journey)
  }

  // Soft delete journey
  async softDelete(journeyId: string): Promise<void> {
    await this.prisma.journey.update({
      where: { id: journeyId },
      data: { deletedAt: new Date() },
    })
  }

  // Sync job posting associations
  async syncJobPostings(journeyId: string, jobPostingIds: string[]): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Delete existing associations
      await tx.journeyJobPosting.deleteMany({
        where: { journeyId },
      })

      // Create new associations
      if (jobPostingIds.length > 0) {
        await tx.journeyJobPosting.createMany({
          data: jobPostingIds.map((jpId) => ({
            journeyId,
            jobPostingId: jpId,
          })),
        })
      }
    })
  }

  // Add a step to journey
  async addStep(journeyId: string, data: AddStepData): Promise<JourneyStepWithNotificationsDto> {
    return this.prisma.$transaction(async (tx) => {
      // Determine order index
      let orderIndex: string

      if (data.afterStepId) {
        // Insert after specific step
        const afterStep = await tx.journeyStep.findUnique({
          where: { id: data.afterStepId },
          select: { orderIndex: true },
        })

        const nextStep = await tx.journeyStep.findFirst({
          where: {
            journeyId,
            orderIndex: { gt: afterStep?.orderIndex },
            deletedAt: null,
          },
          orderBy: { orderIndex: "asc" },
          select: { orderIndex: true },
        })

        orderIndex = generateIndexBetween(
          afterStep?.orderIndex ?? null,
          nextStep?.orderIndex ?? null
        )
      } else {
        // Add at end (or first if empty)
        const lastStep = await tx.journeyStep.findFirst({
          where: { journeyId, deletedAt: null },
          orderBy: { orderIndex: "desc" },
          select: { orderIndex: true },
        })

        orderIndex = lastStep
          ? generateIndexBetween(lastStep.orderIndex, null)
          : generateFirstIndex()
      }

      // Create the step
      const step = await tx.journeyStep.create({
        data: {
          journeyId,
          name: data.name,
          type: data.type,
          isEnabled: data.isEnabled ?? true,
          config: (data.config ?? {}) as Prisma.InputJsonValue,
          orderIndex,
          timeoutSeconds: data.timeoutSeconds ?? null,
          maxRetries: data.maxRetries ?? 0,
          retryDelayMs: data.retryDelayMs ?? 1000,
        },
        include: {
          notifications: true,
        },
      })

      // Create step notifications
      if (data.notifications && data.notifications.length > 0) {
        await tx.journeyStepNotification.createMany({
          data: data.notifications.map((n) => ({
            stepId: step.id,
            channel: n.channel,
            triggerOn: n.triggerOn ?? NotificationTriggerCondition.ALWAYS,
            isEnabled: n.isEnabled ?? true,
            config: n.config as Prisma.InputJsonValue,
          })),
        })

        // Refetch with notifications
        const updated = await tx.journeyStep.findUnique({
          where: { id: step.id },
          include: { notifications: { where: { deletedAt: null } } },
        })

        return this.toStepWithNotificationsDto(updated!)
      }

      return this.toStepWithNotificationsDto(step)
    })
  }

  // Update a step
  async updateStep(
    stepId: string,
    data: {
      name?: string
      type?: JourneyStepType
      isEnabled?: boolean
      config?: Record<string, unknown>
      timeoutSeconds?: number | null
      maxRetries?: number
      retryDelayMs?: number
    }
  ): Promise<JourneyStepDto> {
    const step = await this.prisma.journeyStep.update({
      where: { id: stepId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.type !== undefined && { type: data.type }),
        ...(data.isEnabled !== undefined && { isEnabled: data.isEnabled }),
        ...(data.config !== undefined && { config: data.config as Prisma.InputJsonValue }),
        ...(data.timeoutSeconds !== undefined && { timeoutSeconds: data.timeoutSeconds }),
        ...(data.maxRetries !== undefined && { maxRetries: data.maxRetries }),
        ...(data.retryDelayMs !== undefined && { retryDelayMs: data.retryDelayMs }),
      },
    })

    return this.toStepDto(step)
  }

  // Delete a step (soft delete)
  async deleteStep(stepId: string): Promise<void> {
    await this.prisma.journeyStep.update({
      where: { id: stepId },
      data: { deletedAt: new Date() },
    })
  }

  // Reorder steps
  async reorderSteps(journeyId: string, stepIds: string[]): Promise<void> {
    const indices = generateSequentialIndices(stepIds.length)

    await this.prisma.$transaction(
      stepIds.map((stepId, index) =>
        this.prisma.journeyStep.update({
          where: { id: stepId },
          data: { orderIndex: indices[index] },
        })
      )
    )
  }

  // Add step notification
  async addStepNotification(
    stepId: string,
    data: {
      channel: JourneyNotificationChannel
      triggerOn?: NotificationTriggerCondition
      isEnabled?: boolean
      config: Record<string, unknown>
    }
  ): Promise<JourneyStepNotificationDto> {
    const notification = await this.prisma.journeyStepNotification.create({
      data: {
        stepId,
        channel: data.channel,
        triggerOn: data.triggerOn ?? NotificationTriggerCondition.ALWAYS,
        isEnabled: data.isEnabled ?? true,
        config: data.config as Prisma.InputJsonValue,
      },
    })

    return this.toStepNotificationDto(notification)
  }

  // Update notification
  async updateNotification(
    notificationId: string,
    data: {
      channel?: JourneyNotificationChannel
      triggerOn?: NotificationTriggerCondition
      isEnabled?: boolean
      config?: Record<string, unknown>
    }
  ): Promise<JourneyStepNotificationDto> {
    const notification = await this.prisma.journeyStepNotification.update({
      where: { id: notificationId },
      data: {
        ...(data.channel !== undefined && { channel: data.channel }),
        ...(data.triggerOn !== undefined && { triggerOn: data.triggerOn }),
        ...(data.isEnabled !== undefined && { isEnabled: data.isEnabled }),
        ...(data.config !== undefined && { config: data.config as Prisma.InputJsonValue }),
      },
    })

    return this.toStepNotificationDto(notification)
  }

  // Delete notification (soft delete)
  async deleteNotification(notificationId: string): Promise<void> {
    await this.prisma.journeyStepNotification.update({
      where: { id: notificationId },
      data: { deletedAt: new Date() },
    })
  }

  // Get organization ID for a journey
  async getOrganizationId(journeyId: string): Promise<string | null> {
    const journey = await this.prisma.journey.findUnique({
      where: { id: journeyId },
      select: { organizationId: true },
    })

    return journey?.organizationId ?? null
  }

  // Get step's journey ID (for validation)
  async getStepJourneyId(stepId: string): Promise<string | null> {
    const step = await this.prisma.journeyStep.findUnique({
      where: { id: stepId },
      select: { journeyId: true },
    })

    return step?.journeyId ?? null
  }

  // Check if journey has active executions
  async hasActiveExecutions(journeyId: string): Promise<boolean> {
    const count = await this.prisma.journeyExecution.count({
      where: {
        journeyId,
        status: {
          in: [JourneyExecutionStatus.PENDING, JourneyExecutionStatus.RUNNING],
        },
        deletedAt: null,
      },
    })

    return count > 0
  }

  // Duplicate a journey
  async duplicate(journeyId: string, createdById: string): Promise<JourneyDto> {
    const original = await this.findById(journeyId)
    if (!original) {
      throw new Error("Journey not found")
    }

    // Generate unique name
    let baseName = `${original.name} (Copy)`
    let name = baseName
    let counter = 1

    while (await this.findByName(original.organizationId, name)) {
      counter++
      name = `${baseName} ${counter}`
    }

    // Create duplicate with DRAFT status
    return this.create({
      organizationId: original.organizationId,
      name,
      description: original.description ?? undefined,
      triggerType: original.triggerType,
      triggerConfig: original.triggerConfig,
      createdById,
      steps: original.steps.map((step) => ({
        name: step.name,
        type: step.type,
        isEnabled: step.isEnabled,
        config: step.config as Record<string, unknown>,
        timeoutSeconds: step.timeoutSeconds ?? undefined,
        maxRetries: step.maxRetries,
        retryDelayMs: step.retryDelayMs,
        notifications: (step as JourneyStepWithNotificationsDto).notifications?.map((n) => ({
          channel: n.channel,
          triggerOn: n.triggerOn,
          isEnabled: n.isEnabled,
          config: n.config,
        })),
      })),
      triggerNotifications: original.triggerNotifications.map((n) => ({
        channel: n.channel,
        triggerOn: n.triggerOn,
        isEnabled: n.isEnabled,
        config: n.config,
      })),
      jobPostingIds: original.jobPostings.map((jp) => jp.id),
    })
  }
}
