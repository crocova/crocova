import { Injectable } from "@nestjs/common"
import {
  NotificationDispatchLog,
  NotificationDispatchStatus,
  NotificationTriggerCondition,
} from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"

export interface CreateDispatchLogData {
  notificationId: string
  executionId: string
  stepExecutionId?: string
  triggerCondition: NotificationTriggerCondition
  recipientEmail: string
}

export interface DispatchLogDto {
  id: string
  notificationId: string
  executionId: string
  stepExecutionId: string | null
  triggerCondition: NotificationTriggerCondition
  recipientEmail: string
  status: NotificationDispatchStatus
  messageId: string | null
  errorMessage: string | null
  sentAt: Date | null
  createdAt: Date
}

@Injectable()
export class NotificationDispatchLogRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(log: NotificationDispatchLog): DispatchLogDto {
    return {
      id: log.id,
      notificationId: log.notificationId,
      executionId: log.executionId,
      stepExecutionId: log.stepExecutionId,
      triggerCondition: log.triggerCondition,
      recipientEmail: log.recipientEmail,
      status: log.status,
      messageId: log.messageId,
      errorMessage: log.errorMessage,
      sentAt: log.sentAt,
      createdAt: log.createdAt,
    }
  }

  /**
   * Find dispatch log by notification and execution IDs
   * Used for idempotency check before sending
   */
  async findByNotificationAndExecution(
    notificationId: string,
    executionId: string
  ): Promise<DispatchLogDto | null> {
    const log = await this.prisma.notificationDispatchLog.findUnique({
      where: {
        notificationId_executionId: {
          notificationId,
          executionId,
        },
      },
    })

    return log ? this.toDto(log) : null
  }

  /**
   * Create a new dispatch log record with PENDING status
   * This serves as the idempotency key - prevents duplicate sends
   */
  async create(data: CreateDispatchLogData): Promise<DispatchLogDto> {
    const log = await this.prisma.notificationDispatchLog.create({
      data: {
        notificationId: data.notificationId,
        executionId: data.executionId,
        stepExecutionId: data.stepExecutionId,
        triggerCondition: data.triggerCondition,
        recipientEmail: data.recipientEmail,
        status: NotificationDispatchStatus.PENDING,
      },
    })

    return this.toDto(log)
  }

  /**
   * Create or update dispatch log (upsert)
   * Returns existing record if already sent, creates new one otherwise
   */
  async upsert(data: CreateDispatchLogData): Promise<DispatchLogDto> {
    const log = await this.prisma.notificationDispatchLog.upsert({
      where: {
        notificationId_executionId: {
          notificationId: data.notificationId,
          executionId: data.executionId,
        },
      },
      create: {
        notificationId: data.notificationId,
        executionId: data.executionId,
        stepExecutionId: data.stepExecutionId,
        triggerCondition: data.triggerCondition,
        recipientEmail: data.recipientEmail,
        status: NotificationDispatchStatus.PENDING,
      },
      update: {
        // Don't update if already exists - idempotency
      },
    })

    return this.toDto(log)
  }

  /**
   * Mark dispatch log as sent
   */
  async markSent(id: string, messageId: string): Promise<DispatchLogDto> {
    const log = await this.prisma.notificationDispatchLog.update({
      where: { id },
      data: {
        status: NotificationDispatchStatus.SENT,
        messageId,
        sentAt: new Date(),
      },
    })

    return this.toDto(log)
  }

  /**
   * Mark dispatch log as failed
   */
  async markFailed(id: string, errorMessage: string): Promise<DispatchLogDto> {
    const log = await this.prisma.notificationDispatchLog.update({
      where: { id },
      data: {
        status: NotificationDispatchStatus.FAILED,
        errorMessage,
      },
    })

    return this.toDto(log)
  }

  /**
   * Find all dispatch logs for an execution
   */
  async findByExecutionId(executionId: string): Promise<DispatchLogDto[]> {
    const logs = await this.prisma.notificationDispatchLog.findMany({
      where: { executionId },
      orderBy: { createdAt: "asc" },
    })

    return logs.map((log) => this.toDto(log))
  }

  /**
   * Find failed dispatch logs (for retry/alerting)
   */
  async findFailed(limit: number = 100): Promise<DispatchLogDto[]> {
    const logs = await this.prisma.notificationDispatchLog.findMany({
      where: { status: NotificationDispatchStatus.FAILED },
      orderBy: { createdAt: "desc" },
      take: limit,
    })

    return logs.map((log) => this.toDto(log))
  }
}
