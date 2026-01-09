import { Injectable } from "@nestjs/common"
import {
  InterviewReminder,
  ReminderRecipientType,
  ReminderStatus,
  ReminderType,
} from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { InterviewReminderDto } from "../dto/reminder.dto"

@Injectable()
export class ReminderRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(reminder: InterviewReminder): InterviewReminderDto {
    return plainToInstance(InterviewReminderDto, reminder, { excludeExtraneousValues: true })
  }

  // eslint-disable-next-line crocova/no-unused-repository-methods -- Reserved for single reminder creation
  async create(data: {
    interviewId: string
    reminderType: ReminderType
    scheduledFor: Date
    recipientEmail: string
    recipientType: ReminderRecipientType
  }): Promise<InterviewReminderDto> {
    const reminder = await this.prisma.interviewReminder.create({
      data: {
        interviewId: data.interviewId,
        reminderType: data.reminderType,
        scheduledFor: data.scheduledFor,
        recipientEmail: data.recipientEmail,
        recipientType: data.recipientType,
        status: ReminderStatus.PENDING,
      },
    })

    return this.toDto(reminder)
  }

  async createMany(
    reminders: {
      interviewId: string
      reminderType: ReminderType
      scheduledFor: Date
      recipientEmail: string
      recipientType: ReminderRecipientType
    }[]
  ): Promise<number> {
    const result = await this.prisma.interviewReminder.createMany({
      data: reminders.map((r) => ({
        interviewId: r.interviewId,
        reminderType: r.reminderType,
        scheduledFor: r.scheduledFor,
        recipientEmail: r.recipientEmail,
        recipientType: r.recipientType,
        status: ReminderStatus.PENDING,
      })),
      skipDuplicates: true,
    })

    return result.count
  }

  async findDueReminders(limit: number = 100): Promise<InterviewReminderDto[]> {
    const reminders = await this.prisma.interviewReminder.findMany({
      where: {
        status: ReminderStatus.PENDING,
        scheduledFor: { lte: new Date() },
        deletedAt: null,
      },
      orderBy: { scheduledFor: "asc" },
      take: limit,
    })

    return reminders.map((r) => this.toDto(r))
  }

  // eslint-disable-next-line crocova/no-unused-repository-methods -- Reserved for viewing reminders per interview
  async findByInterview(interviewId: string): Promise<InterviewReminderDto[]> {
    const reminders = await this.prisma.interviewReminder.findMany({
      where: {
        interviewId,
        deletedAt: null,
      },
      orderBy: { scheduledFor: "asc" },
    })

    return reminders.map((r) => this.toDto(r))
  }

  async markAsSent(reminderId: string): Promise<void> {
    await this.prisma.interviewReminder.update({
      where: { id: reminderId },
      data: {
        status: ReminderStatus.SENT,
        sentAt: new Date(),
      },
    })
  }

  async markAsFailed(reminderId: string, error: string): Promise<void> {
    await this.prisma.interviewReminder.update({
      where: { id: reminderId },
      data: {
        status: ReminderStatus.FAILED,
        error,
      },
    })
  }

  async cancelRemindersForInterview(interviewId: string): Promise<void> {
    await this.prisma.interviewReminder.updateMany({
      where: {
        interviewId,
        status: ReminderStatus.PENDING,
      },
      data: {
        status: ReminderStatus.CANCELLED,
      },
    })
  }

  async updateScheduledTimeForInterview(
    interviewId: string,
    oldScheduledAt: Date,
    newScheduledAt: Date
  ): Promise<void> {
    // Get the time difference
    const timeDiff = newScheduledAt.getTime() - oldScheduledAt.getTime()

    // Get all pending reminders for this interview
    const reminders = await this.prisma.interviewReminder.findMany({
      where: {
        interviewId,
        status: ReminderStatus.PENDING,
        deletedAt: null,
      },
    })

    // Update each reminder's scheduled time
    for (const reminder of reminders) {
      const newReminderTime = new Date(reminder.scheduledFor.getTime() + timeDiff)

      // Only update if the new time is still in the future
      if (newReminderTime > new Date()) {
        await this.prisma.interviewReminder.update({
          where: { id: reminder.id },
          data: { scheduledFor: newReminderTime },
        })
      } else {
        // Cancel reminders that would be in the past
        await this.prisma.interviewReminder.update({
          where: { id: reminder.id },
          data: { status: ReminderStatus.CANCELLED },
        })
      }
    }
  }

  async findById(reminderId: string): Promise<InterviewReminderDto | null> {
    const reminder = await this.prisma.interviewReminder.findUnique({
      where: { id: reminderId, deletedAt: null },
    })

    return reminder ? this.toDto(reminder) : null
  }
}
