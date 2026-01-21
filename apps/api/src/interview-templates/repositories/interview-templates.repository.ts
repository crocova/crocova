import { Injectable } from "@nestjs/common"
import { InterviewFormat, InterviewTemplate } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import {
  InterviewTemplateDto,
  InterviewTemplateWithDetailsDto,
} from "../dtos/interview-template.dto"

type InterviewTemplateWithCreator = InterviewTemplate & {
  createdBy: {
    id: string
    name: string | null
    email: string
    image: string | null
  }
}

type InterviewTemplateWithDepartment = InterviewTemplateWithCreator & {
  _count?: { organization?: number; scheduledInterviews?: number }
}

interface CreateInterviewTemplateData {
  organizationId: string
  name: string
  description?: string
  departmentId?: string
  duration: number
  format: InterviewFormat
  interviewerCount: number
  interviewerSlots: { type: "POOL" | "SPECIFIC"; poolId?: string; interviewerId?: string }[]
  enableSelfScheduling: boolean
  schedulingWindowDays: number
  bufferMinutes: number
  allowReschedule: boolean
  maxReschedules: number
  rescheduleDeadlineHours: number
  reminders: { hoursBefore: number }[]
  meetingDescription?: string
  emailTemplateId?: string
  emailSenderAccountId?: string
  createdById: string
}

interface UpdateInterviewTemplateData {
  name?: string
  description?: string
  departmentId?: string | null
  duration?: number
  format?: InterviewFormat
  interviewerCount?: number
  interviewerSlots?: { type: "POOL" | "SPECIFIC"; poolId?: string; interviewerId?: string }[]
  enableSelfScheduling?: boolean
  schedulingWindowDays?: number
  bufferMinutes?: number
  allowReschedule?: boolean
  maxReschedules?: number
  rescheduleDeadlineHours?: number
  reminders?: { hoursBefore: number }[]
  meetingDescription?: string | null
  emailTemplateId?: string | null
  emailSenderAccountId?: string | null
}

@Injectable()
export class InterviewTemplatesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Normalize interviewerSlots array to match interviewerCount.
   * This ensures the API always returns correctly sized arrays,
   * even if the database has mismatched data.
   */
  private normalizeSlots(interviewerSlots: unknown, interviewerCount: number): unknown[] {
    const slots: unknown[] = Array.isArray(interviewerSlots) ? [...interviewerSlots] : []

    // Pad with empty POOL slots if needed
    while (slots.length < interviewerCount) {
      slots.push({ type: "POOL" })
    }

    // Trim excess slots if needed
    if (slots.length > interviewerCount) {
      return slots.slice(0, interviewerCount)
    }

    return slots
  }

  private toDto(template: InterviewTemplate): InterviewTemplateDto {
    return plainToInstance(
      InterviewTemplateDto,
      {
        ...template,
        createdBy: template.createdById,
        interviewerSlots: this.normalizeSlots(template.interviewerSlots, template.interviewerCount),
        reminders: template.reminders as unknown[],
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithDetailsDto(
    template: InterviewTemplateWithDepartment,
    departmentName?: string | null,
    usageCount = 0
  ): InterviewTemplateWithDetailsDto {
    return plainToInstance(
      InterviewTemplateWithDetailsDto,
      {
        ...template,
        createdBy: template.createdById,
        interviewerSlots: this.normalizeSlots(template.interviewerSlots, template.interviewerCount),
        reminders: template.reminders as unknown[],
        creator: template.createdBy
          ? {
              id: template.createdBy.id,
              name: template.createdBy.name,
              email: template.createdBy.email,
              image: template.createdBy.image,
            }
          : undefined,
        departmentName,
        usageCount,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findByIdWithDetails(
    id: string,
    organizationId: string
  ): Promise<InterviewTemplateWithDetailsDto | null> {
    const template = await this.prisma.interviewTemplate.findFirst({
      where: {
        id,
        organizationId,
        deletedAt: null,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })

    if (!template) return null

    // Get department name if departmentId exists
    let departmentName: string | null = null
    if (template.departmentId) {
      const department = await this.prisma.department.findFirst({
        where: { id: template.departmentId, deletedAt: null },
        select: { name: true },
      })
      departmentName = department?.name || null
    }

    // Get usage count (number of interviews created with this template)
    const usageCount = await this.getUsageCount(id)

    return this.toWithDetailsDto(template, departmentName, usageCount)
  }

  async findByName(organizationId: string, name: string): Promise<InterviewTemplateDto | null> {
    const template = await this.prisma.interviewTemplate.findFirst({
      where: {
        organizationId,
        name,
        deletedAt: null,
      },
    })

    return template ? this.toDto(template) : null
  }

  async findAll(organizationId: string): Promise<InterviewTemplateWithDetailsDto[]> {
    const templates = await this.prisma.interviewTemplate.findMany({
      where: {
        organizationId,
        deletedAt: null,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        // Count interviews using this template
        _count: {
          select: {
            scheduledInterviews: {
              where: { deletedAt: null },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    // Get department names for all templates
    const departmentIds = templates
      .map((t) => t.departmentId)
      .filter((id): id is string => id !== null)

    const departments = departmentIds.length
      ? await this.prisma.department.findMany({
          where: { id: { in: departmentIds }, deletedAt: null },
          select: { id: true, name: true },
        })
      : []

    const departmentMap = new Map(departments.map((d) => [d.id, d.name]))

    return templates.map((template) =>
      this.toWithDetailsDto(
        template,
        departmentMap.get(template.departmentId || "") || null,
        template._count?.scheduledInterviews ?? 0
      )
    )
  }

  async create(data: CreateInterviewTemplateData): Promise<InterviewTemplateDto> {
    const template = await this.prisma.interviewTemplate.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        description: data.description,
        departmentId: data.departmentId,
        duration: data.duration,
        format: data.format,
        interviewerCount: data.interviewerCount,
        interviewerSlots: data.interviewerSlots,
        enableSelfScheduling: data.enableSelfScheduling,
        schedulingWindowDays: data.schedulingWindowDays,
        bufferMinutes: data.bufferMinutes,
        allowReschedule: data.allowReschedule,
        maxReschedules: data.maxReschedules,
        rescheduleDeadlineHours: data.rescheduleDeadlineHours,
        reminders: data.reminders,
        meetingDescription: data.meetingDescription,
        emailTemplateId: data.emailTemplateId,
        emailSenderAccountId: data.emailSenderAccountId,
        createdById: data.createdById,
      },
    })

    return this.toDto(template)
  }

  async update(
    id: string,
    organizationId: string,
    data: UpdateInterviewTemplateData
  ): Promise<InterviewTemplateDto> {
    // Verify template exists and belongs to organization (defense-in-depth)
    const existing = await this.prisma.interviewTemplate.findFirst({
      where: { id, organizationId, deletedAt: null },
    })

    if (!existing) {
      throw new Error("Template not found")
    }

    const template = await this.prisma.interviewTemplate.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        departmentId: data.departmentId,
        duration: data.duration,
        format: data.format,
        interviewerCount: data.interviewerCount,
        interviewerSlots: data.interviewerSlots,
        enableSelfScheduling: data.enableSelfScheduling,
        schedulingWindowDays: data.schedulingWindowDays,
        bufferMinutes: data.bufferMinutes,
        allowReschedule: data.allowReschedule,
        maxReschedules: data.maxReschedules,
        rescheduleDeadlineHours: data.rescheduleDeadlineHours,
        reminders: data.reminders,
        meetingDescription: data.meetingDescription,
        emailTemplateId: data.emailTemplateId,
        emailSenderAccountId: data.emailSenderAccountId,
      },
    })

    return this.toDto(template)
  }

  async softDelete(id: string, organizationId: string): Promise<void> {
    // Use updateMany with compound WHERE for organization isolation (defense-in-depth)
    const result = await this.prisma.interviewTemplate.updateMany({
      where: { id, organizationId, deletedAt: null },
      data: { deletedAt: new Date() },
    })

    if (result.count === 0) {
      throw new Error("Template not found")
    }
  }

  async duplicate(
    id: string,
    organizationId: string,
    createdById: string,
    newName: string
  ): Promise<InterviewTemplateDto> {
    const original = await this.prisma.interviewTemplate.findFirst({
      where: { id, organizationId, deletedAt: null },
    })

    if (!original) {
      throw new Error("Template not found")
    }

    const template = await this.prisma.interviewTemplate.create({
      data: {
        organizationId: original.organizationId,
        name: newName,
        description: original.description,
        departmentId: original.departmentId,
        duration: original.duration,
        format: original.format,
        interviewerCount: original.interviewerCount,
        interviewerSlots: original.interviewerSlots as object,
        enableSelfScheduling: original.enableSelfScheduling,
        schedulingWindowDays: original.schedulingWindowDays,
        bufferMinutes: original.bufferMinutes,
        allowReschedule: original.allowReschedule,
        maxReschedules: original.maxReschedules,
        rescheduleDeadlineHours: original.rescheduleDeadlineHours,
        reminders: original.reminders as object,
        meetingDescription: original.meetingDescription,
        emailTemplateId: original.emailTemplateId,
        emailSenderAccountId: original.emailSenderAccountId,
        createdById,
      },
    })

    return this.toDto(template)
  }

  /**
   * Get the usage count for a template (number of interviews created with it)
   */
  async getUsageCount(templateId: string): Promise<number> {
    return this.prisma.scheduledInterview.count({
      where: {
        templateId,
        deletedAt: null,
      },
    })
  }
}
