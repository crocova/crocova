import { Injectable } from "@nestjs/common"
import {
  Journey,
  JourneyEventAction,
  JourneyExecutionStatus,
  JourneyJobPosting,
  JourneyNotificationChannel,
  JourneyStatus,
  JourneyStep,
  JourneyStepNotification,
  JourneyStepType,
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
import { JourneyStepWithNotificationsDto } from "../dtos/journey-step.dto"
import {
  JourneyDto,
  JourneyJobPostingListDto,
  JourneyJobPostingSummaryDto,
  JourneySummaryDto,
  JourneyWithDetailsDto,
} from "../dtos/journey.dto"
import { generateSequentialIndices } from "../utils/fractional-index.util"
import { JourneyEventsRepository } from "./journey-events.repository"

// Types for Prisma queries with relations
type JourneyWithRelations = Journey & {
  createdBy?: { id: string; name: string | null; email: string; image: string | null }
  updatedBy?: { id: string; name: string | null; email: string; image: string | null } | null
  steps?: Array<
    JourneyStep & {
      notifications?: JourneyStepNotification[]
    }
  >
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
    isTriggerStep?: boolean
    _count?: { notifications: number }
  }>
  jobPostings?: Array<{
    jobPosting: { id: string; title: string }
  }>
}

export interface JourneyListResult {
  data: JourneySummaryDto[]
  total: number
  unfilteredTotal: number
}

export interface CreateJourneyStepNotificationData {
  channel: JourneyNotificationChannel
  triggerOn?: NotificationTriggerCondition
  isEnabled?: boolean
  config: Record<string, unknown>
}

export interface CreateJourneyStepData {
  name: string
  type: JourneyStepType
  isEnabled?: boolean
  config?: Record<string, unknown>
  timeoutSeconds?: number
  maxRetries?: number
  retryDelayMs?: number
  notifications?: CreateJourneyStepNotificationData[]
}

export interface CreateJourneyData {
  organizationId: string
  name: string
  description?: string
  triggerType: JourneyTriggerType
  triggerConfig?: Record<string, unknown>
  createdById: string
  steps?: CreateJourneyStepData[]
  triggerNotifications?: CreateJourneyStepNotificationData[]
  jobPostingIds?: string[]
}

@Injectable()
export class JourneysRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsRepository: JourneyEventsRepository
  ) {}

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
    // Count notifications from all steps (trigger step notifications are included)
    const totalNotificationCount =
      journey.steps?.reduce((sum, step) => sum + (step._count?.notifications ?? 0), 0) ?? 0
    // Count only non-trigger steps for stepCount
    const regularStepCount =
      journey.steps?.filter((step) => !step.isTriggerStep).length ?? journey._count?.steps ?? 0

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
        stepCount: regularStepCount,
        notificationCount: totalNotificationCount,
        activeExecutionCount: journey._count?.executions ?? 0,
        jobPostings,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithDetailsDto(journey: JourneyWithRelations): JourneyWithDetailsDto {
    // Separate trigger step from regular steps
    const allSteps = journey.steps ?? []
    const triggerStep = allSteps.find((s) => s.isTriggerStep)
    const regularSteps = allSteps.filter((s) => !s.isTriggerStep)

    // Map regular steps (exclude trigger step from steps array)
    const steps = regularSteps
      .sort((a, b) => a.orderIndex.localeCompare(b.orderIndex, undefined, { numeric: true }))
      .map((step) => this.toStepWithNotificationsDto(step))

    // Map trigger notifications from trigger step
    const triggerNotifications = (triggerStep?.notifications ?? []).map((n) =>
      this.toStepNotificationAsTriggerDto(n)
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

  /**
   * Convert a step notification (from trigger step) to trigger notification DTO format
   * This allows trigger step notifications to be returned in the same format as before
   */
  private toStepNotificationAsTriggerDto(
    notification: JourneyStepNotification
  ): JourneyNotificationDto {
    return plainToInstance(
      JourneyNotificationDto,
      {
        id: notification.id,
        channel: notification.channel,
        triggerOn: notification.triggerOn,
        isEnabled: notification.isEnabled,
        config: notification.config as Record<string, unknown>,
        createdAt: notification.createdAt,
        updatedAt: notification.updatedAt,
      },
      { excludeExtraneousValues: true }
    )
  }

  // Helper methods for create transaction
  private async createStepNotifications(
    tx: Prisma.TransactionClient,
    stepId: string,
    notifications: CreateJourneyStepNotificationData[]
  ): Promise<void> {
    if (notifications.length === 0) return
    await tx.journeyStepNotification.createMany({
      data: notifications.map((n) => ({
        stepId,
        channel: n.channel,
        triggerOn: n.triggerOn ?? NotificationTriggerCondition.ALWAYS,
        isEnabled: n.isEnabled ?? true,
        config: n.config as Prisma.InputJsonValue,
      })),
    })
  }

  private async createScheduleInterviewNotification(
    tx: Prisma.TransactionClient,
    stepId: string,
    stepData: CreateJourneyStepData
  ): Promise<void> {
    if (stepData.type !== JourneyStepType.SCHEDULE_INTERVIEW) return

    const config = stepData.config as Record<string, unknown> | undefined
    const emailTemplateId = config?.emailTemplateId as string | undefined
    const emailSenderAccountId = config?.emailSenderAccountId as string | undefined

    if (!emailTemplateId || !emailSenderAccountId) return

    const hasOnWaitingNotification = stepData.notifications?.some(
      (n) =>
        n.channel === JourneyNotificationChannel.EMAIL &&
        n.triggerOn === NotificationTriggerCondition.ON_WAITING
    )

    if (hasOnWaitingNotification) return

    await tx.journeyStepNotification.create({
      data: {
        stepId,
        channel: JourneyNotificationChannel.EMAIL,
        triggerOn: NotificationTriggerCondition.ON_WAITING,
        isEnabled: true,
        config: {
          templateId: emailTemplateId,
          senderAccountId: emailSenderAccountId,
          recipient: "APPLICANT",
        } as Prisma.InputJsonValue,
      },
    })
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

    // Base where clause for unfiltered count (just org + not deleted)
    const baseWhere: Prisma.JourneyWhereInput = {
      organizationId,
      deletedAt: null,
    }

    const [journeys, total, unfilteredTotal] = await Promise.all([
      this.prisma.journey.findMany({
        where,
        include: {
          _count: {
            select: { steps: true, executions: true },
          },
          steps: {
            select: {
              isTriggerStep: true,
              _count: { select: { notifications: true } },
            },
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
      this.prisma.journey.count({ where: baseWhere }),
    ])

    return {
      data: journeys.map((j) => this.toSummaryDto(j)),
      total,
      unfilteredTotal,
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

      // Create trigger step (step 0) - always first, auto-created
      const triggerStep = await tx.journeyStep.create({
        data: {
          journeyId: created.id,
          name: "Application Received",
          type: JourneyStepType.APPLICATION_RECEIVED,
          isEnabled: true,
          isTriggerStep: true,
          config: {} as Prisma.InputJsonValue,
          orderIndex: "0", // Always first
          timeoutSeconds: null,
          maxRetries: 0,
          retryDelayMs: 1000,
        },
      })

      // Create trigger notifications as step notifications on trigger step
      if (data.triggerNotifications) {
        await this.createStepNotifications(tx, triggerStep.id, data.triggerNotifications)
      }

      // Create regular steps with fractional indices (after "0")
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
              isTriggerStep: false,
              config: (stepData.config ?? {}) as Prisma.InputJsonValue,
              orderIndex: indices[i],
              timeoutSeconds: stepData.timeoutSeconds ?? null,
              maxRetries: stepData.maxRetries ?? 0,
              retryDelayMs: stepData.retryDelayMs ?? 1000,
            },
          })

          // Create step notifications
          if (stepData.notifications) {
            await this.createStepNotifications(tx, step.id, stepData.notifications)
          }

          // Auto-create ON_WAITING notification for SCHEDULE_INTERVIEW steps
          await this.createScheduleInterviewNotification(tx, step.id, stepData)
        }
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

    await this.eventsRepository.create({
      action: JourneyEventAction.JOURNEY_CREATED,
      journeyId: journey.id,
      organizationId: journey.organizationId,
      userId: data.createdById,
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

    const changedFields = Object.keys(data).filter(
      (key) => data[key as keyof typeof data] !== undefined
    )
    await this.eventsRepository.create({
      action: JourneyEventAction.JOURNEY_UPDATED,
      journeyId: journey.id,
      organizationId: journey.organizationId,
      userId: updatedById,
      metadata: { changedFields },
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
      },
    })

    const actionMap: Record<JourneyStatus, JourneyEventAction | null> = {
      [JourneyStatus.ACTIVE]: JourneyEventAction.JOURNEY_ACTIVATED,
      [JourneyStatus.PAUSED]: JourneyEventAction.JOURNEY_PAUSED,
      [JourneyStatus.ARCHIVED]: JourneyEventAction.JOURNEY_ARCHIVED,
      [JourneyStatus.DRAFT]: null,
    }

    const action = actionMap[status]
    if (action) {
      await this.eventsRepository.create({
        action,
        journeyId: journey.id,
        organizationId: journey.organizationId,
        userId: updatedById,
      })
    }

    return this.toDto(journey)
  }

  // Soft delete journey
  async softDelete(journeyId: string, deletedById: string): Promise<void> {
    const journey = await this.prisma.journey.update({
      where: { id: journeyId },
      data: { deletedAt: new Date() },
    })

    await this.eventsRepository.create({
      action: JourneyEventAction.JOURNEY_DELETED,
      journeyId: journey.id,
      organizationId: journey.organizationId,
      userId: deletedById,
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

  /**
   * Find existing job posting links for validation (one journey per job posting)
   * Returns job postings that are already linked to other journeys
   */
  async findExistingJobPostingLinks(
    jobPostingIds: string[],
    excludeJourneyId?: string
  ): Promise<Array<{ jobPostingTitle: string; journeyName: string }>> {
    const existingLinks = await this.prisma.journeyJobPosting.findMany({
      where: {
        jobPostingId: { in: jobPostingIds },
        deletedAt: null,
        ...(excludeJourneyId && { journeyId: { not: excludeJourneyId } }),
      },
      include: {
        jobPosting: { select: { title: true } },
        journey: { select: { name: true } },
      },
    })

    return existingLinks.map((link) => ({
      jobPostingTitle: link.jobPosting.title,
      journeyName: link.journey.name,
    }))
  }

  /**
   * Sync journey steps - handles create, update, and soft delete
   * Steps without id are created, steps with id are updated, missing steps are soft deleted
   */
  async syncSteps(
    journeyId: string,
    steps: Array<{
      id?: string
      name?: string
      type?: JourneyStepType
      isEnabled?: boolean
      config?: Record<string, unknown>
      timeoutSeconds?: number | null
      maxRetries?: number
      retryDelayMs?: number
      notifications?: Array<{
        id?: string
        channel?: JourneyNotificationChannel
        triggerOn?: NotificationTriggerCondition
        isEnabled?: boolean
        config?: Record<string, unknown>
      }>
    }>
  ): Promise<void> {
    // eslint-disable-next-line sonarjs/cognitive-complexity -- Complex sync logic with create/update/delete in transaction
    await this.prisma.$transaction(async (tx) => {
      // Get existing steps, EXCLUDING trigger step (trigger step is never synced here)
      const existingSteps = await tx.journeyStep.findMany({
        where: { journeyId, deletedAt: null, isTriggerStep: false },
        select: { id: true },
      })
      const existingStepIds = new Set<string>(existingSteps.map((s) => s.id))

      // Track which steps are in the update
      const updatedStepIds = new Set<string>()

      // Generate new order indices
      const indices = generateSequentialIndices(steps.length)

      for (let i = 0; i < steps.length; i++) {
        const stepData = steps[i]
        const orderIndex = indices[i]

        if (stepData.id && existingStepIds.has(stepData.id)) {
          // Update existing step
          updatedStepIds.add(stepData.id)
          await tx.journeyStep.update({
            where: { id: stepData.id },
            data: {
              ...(stepData.name !== undefined && { name: stepData.name }),
              ...(stepData.type !== undefined && { type: stepData.type }),
              ...(stepData.isEnabled !== undefined && { isEnabled: stepData.isEnabled }),
              ...(stepData.config !== undefined && {
                config: stepData.config as Prisma.InputJsonValue,
              }),
              ...(stepData.timeoutSeconds !== undefined && {
                timeoutSeconds: stepData.timeoutSeconds,
              }),
              ...(stepData.maxRetries !== undefined && { maxRetries: stepData.maxRetries }),
              ...(stepData.retryDelayMs !== undefined && { retryDelayMs: stepData.retryDelayMs }),
              orderIndex,
            },
          })

          // Sync step notifications if provided
          if (stepData.notifications !== undefined) {
            await this.syncStepNotifications(tx, stepData.id, stepData.notifications)
          }

          // Auto-create ON_WAITING notification for SCHEDULE_INTERVIEW steps (on update)
          if (stepData.type === JourneyStepType.SCHEDULE_INTERVIEW) {
            await this.ensureScheduleInterviewNotification(tx, stepData.id, stepData.config)
          }
        } else {
          // Create new step (must have required fields)
          if (!stepData.name || !stepData.type) {
            throw new Error("New steps must have name and type")
          }
          const newStep = await tx.journeyStep.create({
            data: {
              journeyId,
              name: stepData.name,
              type: stepData.type,
              isEnabled: stepData.isEnabled ?? true,
              config: (stepData.config ?? {}) as Prisma.InputJsonValue,
              orderIndex,
              timeoutSeconds: stepData.timeoutSeconds ?? null,
              maxRetries: stepData.maxRetries ?? 0,
              retryDelayMs: stepData.retryDelayMs ?? 1000,
            },
          })

          // Create step notifications
          if (stepData.notifications && stepData.notifications.length > 0) {
            await tx.journeyStepNotification.createMany({
              data: stepData.notifications.map((n) => ({
                stepId: newStep.id,
                channel: n.channel!,
                triggerOn: n.triggerOn ?? NotificationTriggerCondition.ALWAYS,
                isEnabled: n.isEnabled ?? true,
                config: (n.config ?? {}) as Prisma.InputJsonValue,
              })),
            })
          }

          // Auto-create ON_WAITING notification for SCHEDULE_INTERVIEW steps (on create)
          if (stepData.type === JourneyStepType.SCHEDULE_INTERVIEW) {
            await this.ensureScheduleInterviewNotification(tx, newStep.id, stepData.config)
          }
        }
      }

      // Soft delete steps that are no longer in the list
      const stepsToDelete = Array.from(existingStepIds).filter((id) => !updatedStepIds.has(id))
      if (stepsToDelete.length > 0) {
        await tx.journeyStep.updateMany({
          where: { id: { in: stepsToDelete } },
          data: { deletedAt: new Date() },
        })
        // Also soft delete notifications for deleted steps
        await tx.journeyStepNotification.updateMany({
          where: { stepId: { in: stepsToDelete } },
          data: { deletedAt: new Date() },
        })
      }
    })
  }

  /**
   * Sync step notifications within a transaction
   */
  private async syncStepNotifications(
    tx: Prisma.TransactionClient,
    stepId: string,
    notifications: Array<{
      id?: string
      channel?: JourneyNotificationChannel
      triggerOn?: NotificationTriggerCondition
      isEnabled?: boolean
      config?: Record<string, unknown>
    }>
  ): Promise<void> {
    // Get existing notifications
    const existingNotifications = await tx.journeyStepNotification.findMany({
      where: { stepId, deletedAt: null },
      select: { id: true },
    })
    const existingIds = new Set<string>(existingNotifications.map((n) => n.id))

    // Track which notifications are in the update
    const updatedIds = new Set<string>()

    for (const notificationData of notifications) {
      if (notificationData.id && existingIds.has(notificationData.id)) {
        // Update existing
        updatedIds.add(notificationData.id)
        await tx.journeyStepNotification.update({
          where: { id: notificationData.id },
          data: {
            ...(notificationData.channel !== undefined && { channel: notificationData.channel }),
            ...(notificationData.triggerOn !== undefined && {
              triggerOn: notificationData.triggerOn,
            }),
            ...(notificationData.isEnabled !== undefined && {
              isEnabled: notificationData.isEnabled,
            }),
            ...(notificationData.config !== undefined && {
              config: notificationData.config as Prisma.InputJsonValue,
            }),
          },
        })
      } else {
        // Create new (must have channel)
        if (!notificationData.channel) {
          throw new Error("New notifications must have channel")
        }
        await tx.journeyStepNotification.create({
          data: {
            stepId,
            channel: notificationData.channel,
            triggerOn: notificationData.triggerOn ?? NotificationTriggerCondition.ALWAYS,
            isEnabled: notificationData.isEnabled ?? true,
            config: (notificationData.config ?? {}) as Prisma.InputJsonValue,
          },
        })
      }
    }

    // Soft delete notifications that are no longer in the list
    const toDelete = Array.from(existingIds).filter((id) => !updatedIds.has(id))
    if (toDelete.length > 0) {
      await tx.journeyStepNotification.updateMany({
        where: { id: { in: toDelete } },
        data: { deletedAt: new Date() },
      })
    }
  }

  /**
   * Ensure ON_WAITING notification exists for SCHEDULE_INTERVIEW steps
   * This auto-creates the notification from step config if not already present
   */
  private async ensureScheduleInterviewNotification(
    tx: Prisma.TransactionClient,
    stepId: string,
    config: Record<string, unknown> | undefined
  ): Promise<void> {
    const emailTemplateId = config?.emailTemplateId as string | undefined
    const emailSenderAccountId = config?.emailSenderAccountId as string | undefined

    if (!emailTemplateId || !emailSenderAccountId) {
      return // Not fully configured, skip
    }

    // Check if ON_WAITING EMAIL notification already exists
    const existingNotification = await tx.journeyStepNotification.findFirst({
      where: {
        stepId,
        channel: JourneyNotificationChannel.EMAIL,
        triggerOn: NotificationTriggerCondition.ON_WAITING,
        deletedAt: null,
      },
    })

    if (existingNotification) {
      // Update existing notification config if it exists
      await tx.journeyStepNotification.update({
        where: { id: existingNotification.id },
        data: {
          config: {
            templateId: emailTemplateId,
            senderAccountId: emailSenderAccountId,
            recipient: "APPLICANT",
          } as Prisma.InputJsonValue,
        },
      })
    } else {
      // Create new notification
      await tx.journeyStepNotification.create({
        data: {
          stepId,
          channel: JourneyNotificationChannel.EMAIL,
          triggerOn: NotificationTriggerCondition.ON_WAITING,
          isEnabled: true,
          config: {
            templateId: emailTemplateId,
            senderAccountId: emailSenderAccountId,
            recipient: "APPLICANT",
          } as Prisma.InputJsonValue,
        },
      })
    }
  }

  /**
   * Sync trigger notifications - handles create, update, and soft delete
   * Trigger notifications are now stored on the trigger step (step 0)
   */
  async syncTriggerNotifications(
    journeyId: string,
    notifications: Array<{
      id?: string
      channel?: JourneyNotificationChannel
      triggerOn?: NotificationTriggerCondition
      isEnabled?: boolean
      config?: Record<string, unknown>
    }>
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Find the trigger step
      const triggerStep = await tx.journeyStep.findFirst({
        where: {
          journeyId,
          isTriggerStep: true,
          deletedAt: null,
        },
        select: { id: true },
      })

      if (!triggerStep) {
        throw new Error("Trigger step not found - journey may be corrupted")
      }

      // Reuse existing step notification sync logic
      await this.syncStepNotifications(tx, triggerStep.id, notifications)
    })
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

  /**
   * Find active journeys that can be triggered for a given organization, trigger type, and job posting
   * Used by event listeners to determine which journeys should be executed
   */
  async findTriggerableJourneys(
    organizationId: string,
    triggerType: JourneyTriggerType,
    jobPostingId: string
  ): Promise<Array<{ id: string; name: string; triggerConfig: unknown }>> {
    return this.prisma.journey.findMany({
      where: {
        organizationId,
        status: JourneyStatus.ACTIVE,
        triggerType,
        deletedAt: null,
        OR: [{ jobPostings: { some: { jobPostingId } } }, { jobPostings: { none: {} } }],
      },
      select: {
        id: true,
        name: true,
        triggerConfig: true,
      },
    })
  }

  /**
   * Find enabled trigger notifications for a journey
   * Used by notification dispatch listener when a journey execution starts
   * Trigger notifications are now stored on the trigger step (step 0)
   */
  async findTriggerNotificationsForDispatch(journeyId: string): Promise<
    Array<{
      id: string
      channel: JourneyNotificationChannel
      triggerOn: NotificationTriggerCondition
      config: unknown
    }>
  > {
    // Find the trigger step first
    const triggerStep = await this.prisma.journeyStep.findFirst({
      where: {
        journeyId,
        isTriggerStep: true,
        deletedAt: null,
      },
      select: { id: true },
    })

    if (!triggerStep) {
      return []
    }

    // Query step notifications on the trigger step
    // Only dispatch ON_SUCCESS and ALWAYS notifications for triggers
    // ON_FAILURE doesn't make sense when a journey starts (nothing has failed yet)
    return this.prisma.journeyStepNotification.findMany({
      where: {
        stepId: triggerStep.id,
        isEnabled: true,
        deletedAt: null,
        OR: [
          { triggerOn: NotificationTriggerCondition.ON_SUCCESS },
          { triggerOn: NotificationTriggerCondition.ALWAYS },
        ],
      },
      select: {
        id: true,
        channel: true,
        triggerOn: true,
        config: true,
      },
    })
  }
}
