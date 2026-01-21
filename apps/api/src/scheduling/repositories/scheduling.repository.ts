import { randomBytes } from "crypto"

import { ConflictException, Injectable } from "@nestjs/common"
import {
  InterviewFormat,
  InterviewParticipant,
  InterviewStatus,
  ParticipantStatus,
  Prisma,
  ScheduledInterview,
} from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  InterviewParticipantWithUserDto,
  ScheduledInterviewDto,
  ScheduledInterviewWithParticipantsDto,
} from "../dto/interview.dto"

/**
 * Participant with interview details for response page
 */
export interface ParticipantWithInterview {
  id: string
  interviewId: string
  userId: string
  isRequired: boolean
  status: ParticipantStatus
  declineReason: string | null
  responseToken: string | null
  user: {
    id: string
    name: string | null
    email: string
  }
  interview: {
    id: string
    organizationId: string
    title: string
    description: string | null
    duration: number
    format: InterviewFormat
    status: InterviewStatus
    scheduledAt: Date | null
    timezone: string | null
    meetingLink: string | null
    candidateName: string
    candidateEmail: string
    participants: Array<{
      id: string
      userId: string
      isRequired: boolean
      status: ParticipantStatus
      user: {
        id: string
        name: string | null
        email: string
      }
    }>
  }
}

type InterviewWithRelations = ScheduledInterview & {
  organization?: { name: string; logo: string | null }
  participants?: (InterviewParticipant & {
    user: { id: string; name: string | null; email: string; image: string | null }
  })[]
}

@Injectable()
export class SchedulingRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(interview: ScheduledInterview): ScheduledInterviewDto {
    return plainToInstance(ScheduledInterviewDto, interview, { excludeExtraneousValues: true })
  }

  private toWithParticipantsDto(
    interview: InterviewWithRelations
  ): ScheduledInterviewWithParticipantsDto {
    return plainToInstance(
      ScheduledInterviewWithParticipantsDto,
      {
        ...interview,
        organizationName: interview.organization?.name || null,
        organizationLogo: interview.organization?.logo || null,
        participants: (interview.participants || []).map((p) =>
          plainToInstance(
            InterviewParticipantWithUserDto,
            {
              ...p,
              user: plainToInstance(UserSummaryDto, p.user, { excludeExtraneousValues: true }),
            },
            { excludeExtraneousValues: true }
          )
        ),
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(interviewId: string): Promise<ScheduledInterviewWithParticipantsDto | null> {
    const interview = await this.prisma.scheduledInterview.findUnique({
      where: { id: interviewId, deletedAt: null },
      include: {
        participants: {
          where: { deletedAt: null },
          include: {
            user: { select: { id: true, name: true, email: true, image: true } },
          },
        },
      },
    })

    return interview ? this.toWithParticipantsDto(interview) : null
  }

  async findByBookingToken(token: string): Promise<ScheduledInterviewWithParticipantsDto | null> {
    const interview = await this.prisma.scheduledInterview.findUnique({
      where: { bookingToken: token, deletedAt: null },
      include: {
        organization: {
          select: { name: true, logo: true },
        },
        participants: {
          where: { deletedAt: null },
          include: {
            user: { select: { id: true, name: true, email: true, image: true } },
          },
        },
      },
    })

    return interview ? this.toWithParticipantsDto(interview) : null
  }

  async findAllByOrganization(
    organizationId: string,
    filters?: {
      status?: InterviewStatus
      fromDate?: Date
      toDate?: Date
    }
  ): Promise<ScheduledInterviewWithParticipantsDto[]> {
    const where: Record<string, unknown> = {
      organizationId,
      deletedAt: null,
    }

    if (filters?.status) {
      where.status = filters.status
    }

    if (filters?.fromDate || filters?.toDate) {
      where.scheduledAt = {}
      if (filters.fromDate) {
        ;(where.scheduledAt as Record<string, Date>).gte = filters.fromDate
      }
      if (filters.toDate) {
        ;(where.scheduledAt as Record<string, Date>).lte = filters.toDate
      }
    }

    const interviews = await this.prisma.scheduledInterview.findMany({
      where,
      include: {
        participants: {
          where: { deletedAt: null },
          include: {
            user: { select: { id: true, name: true, email: true, image: true } },
          },
        },
      },
      orderBy: { scheduledAt: "asc" },
    })

    return interviews.map((i) => this.toWithParticipantsDto(i))
  }

  // eslint-disable-next-line crocova/no-unused-repository-methods -- Used for journey execution queries
  async findByJourneyExecution(
    journeyExecutionId: string
  ): Promise<ScheduledInterviewWithParticipantsDto | null> {
    const interview = await this.prisma.scheduledInterview.findFirst({
      where: {
        journeyExecutionId,
        deletedAt: null,
      },
      include: {
        participants: {
          where: { deletedAt: null },
          include: {
            user: { select: { id: true, name: true, email: true, image: true } },
          },
        },
      },
    })

    return interview ? this.toWithParticipantsDto(interview) : null
  }

  async create(data: {
    organizationId: string
    title: string
    description?: string
    duration: number
    format: InterviewFormat
    candidateEmail: string
    candidateName: string
    journeyExecutionId?: string
    maxReschedules?: number
    templateId?: string
    bufferMinutes?: number
    schedulingWindowDays?: number
    rescheduleDeadlineHours?: number
  }): Promise<ScheduledInterviewDto> {
    const interview = await this.prisma.scheduledInterview.create({
      data: {
        organizationId: data.organizationId,
        title: data.title,
        description: data.description,
        duration: data.duration,
        format: data.format,
        candidateEmail: data.candidateEmail,
        candidateName: data.candidateName,
        journeyExecutionId: data.journeyExecutionId,
        maxReschedules: data.maxReschedules ?? 2,
        templateId: data.templateId,
        bufferMinutes: data.bufferMinutes,
        schedulingWindowDays: data.schedulingWindowDays,
        rescheduleDeadlineHours: data.rescheduleDeadlineHours,
        status: InterviewStatus.PENDING_SCHEDULING,
      },
    })

    return this.toDto(interview)
  }

  async addParticipant(data: {
    interviewId: string
    userId: string
    isRequired?: boolean
  }): Promise<{ id: string; responseToken: string }> {
    const responseToken = randomBytes(32).toString("hex")

    const participant = await this.prisma.interviewParticipant.create({
      data: {
        interviewId: data.interviewId,
        userId: data.userId,
        isRequired: data.isRequired ?? true,
        status: ParticipantStatus.PENDING,
        responseToken,
      },
    })

    return { id: participant.id, responseToken }
  }

  // eslint-disable-next-line crocova/no-unused-repository-methods -- Used for status transitions
  async updateStatus(interviewId: string, status: InterviewStatus): Promise<void> {
    await this.prisma.scheduledInterview.update({
      where: { id: interviewId },
      data: { status },
    })
  }

  async schedule(
    interviewId: string,
    data: {
      scheduledAt: Date
      timezone?: string
      meetingLink?: string
    }
  ): Promise<ScheduledInterviewDto> {
    // Use serializable transaction to prevent race conditions
    const interview = await this.prisma.$transaction(
      async (tx) => {
        // 1. Fetch interview with participants
        const existingInterview = await tx.scheduledInterview.findUnique({
          where: { id: interviewId, deletedAt: null },
          include: {
            participants: {
              where: { deletedAt: null },
              select: { userId: true },
            },
          },
        })

        if (!existingInterview) {
          throw new ConflictException("Interview not found or was deleted")
        }

        // 2. Validate status - can only schedule PENDING_SCHEDULING or RESCHEDULED
        if (
          existingInterview.status !== InterviewStatus.PENDING_SCHEDULING &&
          existingInterview.status !== InterviewStatus.RESCHEDULED
        ) {
          throw new ConflictException(
            `Cannot schedule interview with status ${existingInterview.status}`
          )
        }

        // 3. Check for conflicts with all participants
        const endTime = new Date(
          data.scheduledAt.getTime() + existingInterview.duration * 60 * 1000
        )

        for (const participant of existingInterview.participants) {
          const hasConflict = await this.checkParticipantConflict(
            tx,
            participant.userId,
            data.scheduledAt,
            endTime,
            interviewId
          )

          if (hasConflict) {
            throw new ConflictException(
              "This time slot is no longer available. Please select another time."
            )
          }
        }

        // 4. Proceed with scheduling
        return tx.scheduledInterview.update({
          where: { id: interviewId },
          data: {
            scheduledAt: data.scheduledAt,
            timezone: data.timezone,
            meetingLink: data.meetingLink,
            status: InterviewStatus.SCHEDULED,
            confirmedAt: new Date(),
          },
        })
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        timeout: 10000, // 10 second timeout
      }
    )

    return this.toDto(interview)
  }

  /**
   * Check if a participant has a conflicting interview at the given time.
   * Returns true if there's a conflict, false if the slot is available.
   */
  private async checkParticipantConflict(
    tx: Prisma.TransactionClient,
    userId: string,
    startTime: Date,
    endTime: Date,
    excludeInterviewId: string
  ): Promise<boolean> {
    // Find any scheduled interviews for this user that might overlap
    const potentialConflicts = await tx.scheduledInterview.findMany({
      where: {
        id: { not: excludeInterviewId },
        deletedAt: null,
        status: { in: [InterviewStatus.SCHEDULED, InterviewStatus.RESCHEDULED] },
        scheduledAt: { not: null },
        participants: {
          some: {
            userId,
            deletedAt: null,
          },
        },
      },
      select: {
        scheduledAt: true,
        duration: true,
      },
    })

    // Check each potential conflict for actual time overlap
    for (const conflict of potentialConflicts) {
      if (!conflict.scheduledAt) continue

      const conflictStart = conflict.scheduledAt
      const conflictEnd = new Date(conflictStart.getTime() + conflict.duration * 60 * 1000)

      // Check for overlap: startTime < conflictEnd AND endTime > conflictStart
      if (startTime < conflictEnd && endTime > conflictStart) {
        return true
      }
    }

    return false
  }

  async reschedule(
    interviewId: string,
    data: {
      scheduledAt: Date
    }
  ): Promise<ScheduledInterviewDto> {
    const interview = await this.prisma.scheduledInterview.update({
      where: { id: interviewId },
      data: {
        scheduledAt: data.scheduledAt,
        status: InterviewStatus.RESCHEDULED,
        rescheduleCount: { increment: 1 },
      },
    })

    return this.toDto(interview)
  }

  async cancel(interviewId: string): Promise<void> {
    await this.prisma.scheduledInterview.update({
      where: { id: interviewId },
      data: { status: InterviewStatus.CANCELLED },
    })
  }

  async complete(interviewId: string): Promise<void> {
    await this.prisma.scheduledInterview.update({
      where: { id: interviewId },
      data: {
        status: InterviewStatus.COMPLETED,
        completedAt: new Date(),
      },
    })
  }

  async markNoShow(interviewId: string): Promise<void> {
    await this.prisma.scheduledInterview.update({
      where: { id: interviewId },
      data: { status: InterviewStatus.NO_SHOW },
    })
  }

  async markBookingLinkSent(interviewId: string): Promise<void> {
    await this.prisma.scheduledInterview.update({
      where: { id: interviewId },
      data: { bookingLinkSentAt: new Date() },
    })
  }

  async updateParticipantStatus(
    interviewId: string,
    userId: string,
    status: ParticipantStatus,
    declineReason?: string
  ): Promise<void> {
    await this.prisma.interviewParticipant.update({
      where: {
        interviewId_userId: { interviewId, userId },
      },
      data: {
        status,
        declineReason,
      },
    })
  }

  /**
   * Find a participant by their response token, including interview details
   */
  async findParticipantByResponseToken(token: string): Promise<ParticipantWithInterview | null> {
    const participant = await this.prisma.interviewParticipant.findUnique({
      where: { responseToken: token, deletedAt: null },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        interview: {
          include: {
            participants: {
              where: { deletedAt: null },
              include: {
                user: { select: { id: true, name: true, email: true } },
              },
            },
          },
        },
      },
    })

    if (!participant || participant.interview.deletedAt) {
      return null
    }

    return participant as ParticipantWithInterview
  }

  async setCalendarEventId(
    interviewId: string,
    userId: string,
    calendarEventId: string
  ): Promise<void> {
    await this.prisma.interviewParticipant.update({
      where: {
        interviewId_userId: { interviewId, userId },
      },
      data: { calendarEventId },
    })
  }

  async softDelete(interviewId: string): Promise<void> {
    await this.prisma.scheduledInterview.update({
      where: { id: interviewId },
      data: { deletedAt: new Date() },
    })

    await this.prisma.interviewParticipant.updateMany({
      where: { interviewId },
      data: { deletedAt: new Date() },
    })
  }

  async getUpcomingInterviewsForUser(
    userId: string,
    organizationId: string,
    limit: number = 10
  ): Promise<ScheduledInterviewWithParticipantsDto[]> {
    const interviews = await this.prisma.scheduledInterview.findMany({
      where: {
        organizationId,
        deletedAt: null,
        status: { in: [InterviewStatus.SCHEDULED, InterviewStatus.RESCHEDULED] },
        scheduledAt: { gte: new Date() },
        participants: {
          some: {
            userId,
            deletedAt: null,
            status: { in: [ParticipantStatus.ACCEPTED, ParticipantStatus.PENDING] },
          },
        },
      },
      include: {
        participants: {
          where: { deletedAt: null },
          include: {
            user: { select: { id: true, name: true, email: true, image: true } },
          },
        },
      },
      orderBy: { scheduledAt: "asc" },
      take: limit,
    })

    return interviews.map((i) => this.toWithParticipantsDto(i))
  }
}
