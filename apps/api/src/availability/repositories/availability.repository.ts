import { Injectable } from "@nestjs/common"
import { InterviewerAvailability, InterviewerBlockedTime } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { PrismaService } from "../../prisma/prisma.service"
import { InterviewerAvailabilityDto, InterviewerBlockedTimeDto } from "../dto/availability.dto"

@Injectable()
export class AvailabilityRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toAvailabilityDto(availability: InterviewerAvailability): InterviewerAvailabilityDto {
    return plainToInstance(InterviewerAvailabilityDto, availability, {
      excludeExtraneousValues: true,
    })
  }

  private toBlockedTimeDto(blockedTime: InterviewerBlockedTime): InterviewerBlockedTimeDto {
    return plainToInstance(InterviewerBlockedTimeDto, blockedTime, {
      excludeExtraneousValues: true,
    })
  }

  async findAvailabilitiesByMember(memberId: string): Promise<InterviewerAvailabilityDto[]> {
    const availabilities = await this.prisma.interviewerAvailability.findMany({
      where: {
        memberId,
        deletedAt: null,
      },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    })

    return availabilities.map((a) => this.toAvailabilityDto(a))
  }

  async findAvailabilitiesByPool(poolId: string): Promise<
    (InterviewerAvailabilityDto & {
      member: { userId: string; user: { id: string; name: string | null; email: string } }
    })[]
  > {
    const availabilities = await this.prisma.interviewerAvailability.findMany({
      where: {
        member: {
          poolId,
          deletedAt: null,
          isAvailable: true,
        },
        deletedAt: null,
      },
      include: {
        member: {
          select: {
            userId: true,
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    })

    return availabilities.map((a) => ({
      ...this.toAvailabilityDto(a),
      member: a.member,
    }))
  }

  // eslint-disable-next-line crocova/no-unused-repository-methods -- Reserved for single availability creation
  async createAvailability(data: {
    memberId: string
    dayOfWeek: number
    startTime: string
    endTime: string
    timezone: string
    isRecurring?: boolean
    effectiveFrom?: Date
    effectiveTo?: Date
  }): Promise<InterviewerAvailabilityDto> {
    const availability = await this.prisma.interviewerAvailability.create({
      data: {
        memberId: data.memberId,
        dayOfWeek: data.dayOfWeek,
        startTime: data.startTime,
        endTime: data.endTime,
        timezone: data.timezone,
        isRecurring: data.isRecurring ?? true,
        effectiveFrom: data.effectiveFrom,
        effectiveTo: data.effectiveTo,
      },
    })

    return this.toAvailabilityDto(availability)
  }

  async createManyAvailabilities(
    memberId: string,
    windows: {
      dayOfWeek: number
      startTime: string
      endTime: string
    }[],
    timezone: string,
    isRecurring: boolean = true,
    effectiveFrom?: Date,
    effectiveTo?: Date
  ): Promise<InterviewerAvailabilityDto[]> {
    const data = windows.map((w) => ({
      memberId,
      dayOfWeek: w.dayOfWeek,
      startTime: w.startTime,
      endTime: w.endTime,
      timezone,
      isRecurring,
      effectiveFrom,
      effectiveTo,
    }))

    await this.prisma.interviewerAvailability.createMany({ data })

    return this.findAvailabilitiesByMember(memberId)
  }

  async deleteAllAvailabilitiesForMember(memberId: string): Promise<void> {
    await this.prisma.interviewerAvailability.updateMany({
      where: { memberId },
      data: { deletedAt: new Date() },
    })
  }

  // eslint-disable-next-line crocova/no-unused-repository-methods -- Reserved for single availability deletion
  async deleteAvailability(availabilityId: string): Promise<void> {
    await this.prisma.interviewerAvailability.update({
      where: { id: availabilityId },
      data: { deletedAt: new Date() },
    })
  }

  // Blocked time methods
  async findBlockedTimesByMember(memberId: string): Promise<InterviewerBlockedTimeDto[]> {
    const blockedTimes = await this.prisma.interviewerBlockedTime.findMany({
      where: {
        memberId,
        deletedAt: null,
      },
      orderBy: { startTime: "asc" },
    })

    return blockedTimes.map((bt) => this.toBlockedTimeDto(bt))
  }

  async findBlockedTimesInRange(
    memberIds: string[],
    startDate: Date,
    endDate: Date
  ): Promise<InterviewerBlockedTimeDto[]> {
    const blockedTimes = await this.prisma.interviewerBlockedTime.findMany({
      where: {
        memberId: { in: memberIds },
        deletedAt: null,
        OR: [
          // Block overlaps with range
          {
            startTime: { lt: endDate },
            endTime: { gt: startDate },
          },
        ],
      },
      orderBy: { startTime: "asc" },
    })

    return blockedTimes.map((bt) => this.toBlockedTimeDto(bt))
  }

  /**
   * OPTIMIZED: Find blocked times for users by userIds directly.
   * Joins through InterviewerPoolMember to find blocked times.
   * Used for parallel fetching where we don't have memberIds yet.
   */
  async findBlockedTimesForUserIds(
    userIds: string[],
    startDate: Date,
    endDate: Date
  ): Promise<InterviewerBlockedTimeDto[]> {
    if (userIds.length === 0) return []

    const blockedTimes = await this.prisma.interviewerBlockedTime.findMany({
      where: {
        member: {
          userId: { in: userIds },
          deletedAt: null,
        },
        deletedAt: null,
        startTime: { lt: endDate },
        endTime: { gt: startDate },
      },
      orderBy: { startTime: "asc" },
    })

    return blockedTimes.map((bt) => this.toBlockedTimeDto(bt))
  }

  async createBlockedTime(data: {
    memberId: string
    startTime: Date
    endTime: Date
    reason?: string
  }): Promise<InterviewerBlockedTimeDto> {
    const blockedTime = await this.prisma.interviewerBlockedTime.create({
      data: {
        memberId: data.memberId,
        startTime: data.startTime,
        endTime: data.endTime,
        reason: data.reason,
      },
    })

    return this.toBlockedTimeDto(blockedTime)
  }

  async deleteBlockedTime(blockedTimeId: string): Promise<void> {
    await this.prisma.interviewerBlockedTime.update({
      where: { id: blockedTimeId },
      data: { deletedAt: new Date() },
    })
  }

  async findBlockedTimeById(blockedTimeId: string): Promise<InterviewerBlockedTimeDto | null> {
    const blockedTime = await this.prisma.interviewerBlockedTime.findUnique({
      where: { id: blockedTimeId, deletedAt: null },
    })

    return blockedTime ? this.toBlockedTimeDto(blockedTime) : null
  }

  // Get scheduled interviews in range (for conflict detection)
  async getScheduledInterviewsInRange(
    memberIds: string[],
    startDate: Date,
    endDate: Date
  ): Promise<
    {
      id: string
      scheduledAt: Date
      duration: number
      participantIds: string[]
    }[]
  > {
    // First get userIds for these memberIds
    const members = await this.prisma.interviewerPoolMember.findMany({
      where: { id: { in: memberIds }, deletedAt: null },
      select: { userId: true },
    })
    const userIds = members.map((m) => m.userId)

    if (userIds.length === 0) return []

    return this.getScheduledInterviewsForUserIds(userIds, startDate, endDate)
  }

  /**
   * OPTIMIZED: Get scheduled interviews for users by userIds directly.
   * Eliminates the N+1 pattern of first querying memberIds -> userIds.
   * Used for parallel fetching where we already have userIds.
   */
  async getScheduledInterviewsForUserIds(
    userIds: string[],
    startDate: Date,
    endDate: Date
  ): Promise<
    {
      id: string
      scheduledAt: Date
      duration: number
      participantIds: string[]
    }[]
  > {
    if (userIds.length === 0) return []

    const interviews = await this.prisma.scheduledInterview.findMany({
      where: {
        deletedAt: null,
        status: { in: ["SCHEDULED", "RESCHEDULED"] },
        scheduledAt: {
          gte: startDate,
          lt: endDate,
        },
        participants: {
          some: {
            userId: { in: userIds },
            deletedAt: null,
          },
        },
      },
      include: {
        participants: {
          where: { deletedAt: null },
          select: { userId: true },
        },
      },
    })

    return interviews.map((i) => ({
      id: i.id,
      scheduledAt: i.scheduledAt!,
      duration: i.duration,
      participantIds: i.participants.map((p) => p.userId),
    }))
  }

  // Get member's interview count for a specific day
  async getMemberInterviewCountForDay(memberId: string, date: Date): Promise<number> {
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)

    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    // Get the userId for this member
    const member = await this.prisma.interviewerPoolMember.findUnique({
      where: { id: memberId },
      select: { userId: true },
    })

    if (!member) return 0

    return this.prisma.scheduledInterview.count({
      where: {
        deletedAt: null,
        status: { in: ["SCHEDULED", "RESCHEDULED"] },
        scheduledAt: {
          gte: startOfDay,
          lte: endOfDay,
        },
        participants: {
          some: {
            userId: member.userId,
            deletedAt: null,
          },
        },
      },
    })
  }

  // Get member's interview count for a specific week
  async getMemberInterviewCountForWeek(memberId: string, date: Date): Promise<number> {
    const startOfWeek = new Date(date)
    startOfWeek.setDate(date.getDate() - date.getDay())
    startOfWeek.setHours(0, 0, 0, 0)

    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 7)

    // Get the userId for this member
    const member = await this.prisma.interviewerPoolMember.findUnique({
      where: { id: memberId },
      select: { userId: true },
    })

    if (!member) return 0

    return this.prisma.scheduledInterview.count({
      where: {
        deletedAt: null,
        status: { in: ["SCHEDULED", "RESCHEDULED"] },
        scheduledAt: {
          gte: startOfWeek,
          lt: endOfWeek,
        },
        participants: {
          some: {
            userId: member.userId,
            deletedAt: null,
          },
        },
      },
    })
  }

  // Get member's completed interview count for a specific week
  async getMemberCompletedInterviewCountForWeek(memberId: string, date: Date): Promise<number> {
    const startOfWeek = new Date(date)
    startOfWeek.setDate(date.getDate() - date.getDay())
    startOfWeek.setHours(0, 0, 0, 0)

    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 7)

    // Get the userId for this member
    const member = await this.prisma.interviewerPoolMember.findUnique({
      where: { id: memberId },
      select: { userId: true },
    })

    if (!member) return 0

    return this.prisma.scheduledInterview.count({
      where: {
        deletedAt: null,
        status: "COMPLETED",
        scheduledAt: {
          gte: startOfWeek,
          lt: endOfWeek,
        },
        participants: {
          some: {
            userId: member.userId,
            deletedAt: null,
          },
        },
      },
    })
  }

  // Get pool member with limits
  async getPoolMemberWithLimits(memberId: string): Promise<{
    id: string
    userId: string
    maxInterviewsPerDay: number
    maxInterviewsPerWeek: number
    isAvailable: boolean
  } | null> {
    return this.prisma.interviewerPoolMember.findUnique({
      where: { id: memberId, deletedAt: null },
      select: {
        id: true,
        userId: true,
        maxInterviewsPerDay: true,
        maxInterviewsPerWeek: true,
        isAvailable: true,
      },
    })
  }

  /**
   * BATCH: Get all interview counts for multiple users across a date range.
   * Returns a Map<userId, Map<dateString, { daily: number, weekKey: string }>>
   * This replaces N×M individual queries with a single aggregated query.
   * Uses UTC methods consistently to avoid timezone-related boundary issues.
   */
  async getInterviewCountsByDateRange(
    userIds: string[],
    startDate: Date,
    endDate: Date
  ): Promise<{
    dailyCounts: Map<string, Map<string, number>>
    weeklyCounts: Map<string, Map<string, number>>
  }> {
    if (userIds.length === 0) {
      return { dailyCounts: new Map(), weeklyCounts: new Map() }
    }

    // Extend range to include full weeks for weekly counts
    // Use UTC methods consistently to match toISOString() key extraction
    const rangeStart = new Date(startDate)
    rangeStart.setUTCDate(rangeStart.getUTCDate() - rangeStart.getUTCDay()) // Start of week (UTC)
    rangeStart.setUTCHours(0, 0, 0, 0)

    const rangeEnd = new Date(endDate)
    rangeEnd.setUTCDate(rangeEnd.getUTCDate() + (6 - rangeEnd.getUTCDay())) // End of week (UTC)
    rangeEnd.setUTCHours(23, 59, 59, 999)

    const interviews = await this.prisma.scheduledInterview.findMany({
      where: {
        status: { in: ["SCHEDULED", "RESCHEDULED"] },
        scheduledAt: { gte: rangeStart, lte: rangeEnd },
        deletedAt: null,
        participants: {
          some: { userId: { in: userIds }, deletedAt: null },
        },
      },
      select: {
        scheduledAt: true,
        participants: {
          where: { userId: { in: userIds }, deletedAt: null },
          select: { userId: true },
        },
      },
    })

    // Build daily counts: Map<userId, Map<YYYY-MM-DD, count>>
    const dailyCounts = new Map<string, Map<string, number>>()
    // Build weekly counts: Map<userId, Map<weekKey, count>> where weekKey is YYYY-WW
    const weeklyCounts = new Map<string, Map<string, number>>()

    for (const interview of interviews) {
      if (!interview.scheduledAt) continue

      const dateKey = interview.scheduledAt.toISOString().split("T")[0]
      // Week key: start of week (Sunday) as YYYY-MM-DD using UTC methods
      const weekStart = new Date(interview.scheduledAt)
      weekStart.setUTCDate(weekStart.getUTCDate() - weekStart.getUTCDay())
      const weekKey = weekStart.toISOString().split("T")[0]

      for (const p of interview.participants) {
        // Daily counts
        if (!dailyCounts.has(p.userId)) {
          dailyCounts.set(p.userId, new Map())
        }
        const userDailyMap = dailyCounts.get(p.userId)!
        userDailyMap.set(dateKey, (userDailyMap.get(dateKey) || 0) + 1)

        // Weekly counts
        if (!weeklyCounts.has(p.userId)) {
          weeklyCounts.set(p.userId, new Map())
        }
        const userWeeklyMap = weeklyCounts.get(p.userId)!
        userWeeklyMap.set(weekKey, (userWeeklyMap.get(weekKey) || 0) + 1)
      }
    }

    return { dailyCounts, weeklyCounts }
  }

  /**
   * BATCH: Get all pool memberships with availabilities for multiple users.
   * Returns all data needed for slot generation in a single query.
   */
  async findMembersWithAvailabilitiesByUserIds(userIds: string[]): Promise<
    {
      id: string
      userId: string
      maxInterviewsPerDay: number
      maxInterviewsPerWeek: number
      isAvailable: boolean
      user: {
        id: string
        name: string | null
        email: string
        timezone: { code: string } | null
      }
      availabilities: {
        id: string
        memberId: string
        dayOfWeek: number
        startTime: string
        endTime: string
        timezone: string
        isRecurring: boolean
        effectiveFrom: Date | null
        effectiveTo: Date | null
        createdAt: Date
        updatedAt: Date
      }[]
    }[]
  > {
    if (userIds.length === 0) return []

    return this.prisma.interviewerPoolMember.findMany({
      where: {
        userId: { in: userIds },
        isAvailable: true,
        deletedAt: null,
      },
      select: {
        id: true,
        userId: true,
        maxInterviewsPerDay: true,
        maxInterviewsPerWeek: true,
        isAvailable: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            timezone: {
              select: { code: true },
            },
          },
        },
        availabilities: {
          where: { deletedAt: null },
          select: {
            id: true,
            memberId: true,
            dayOfWeek: true,
            startTime: true,
            endTime: true,
            timezone: true,
            isRecurring: true,
            effectiveFrom: true,
            effectiveTo: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
        },
      },
    })
  }

  // Get pool memberships for a user
  async getPoolMembershipsByUserId(userId: string): Promise<
    {
      id: string
      poolId: string
      userId: string
      maxInterviewsPerDay: number
      maxInterviewsPerWeek: number
      isAvailable: boolean
      user: {
        id: string
        name: string | null
        email: string
        timezone: { id: string; code: string; label: string; utcOffset: string } | null
      }
    }[]
  > {
    return this.prisma.interviewerPoolMember.findMany({
      where: {
        userId,
        isAvailable: true,
        deletedAt: null,
      },
      select: {
        id: true,
        poolId: true,
        userId: true,
        maxInterviewsPerDay: true,
        maxInterviewsPerWeek: true,
        isAvailable: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            timezone: {
              select: {
                id: true,
                code: true,
                label: true,
                utcOffset: true,
              },
            },
          },
        },
      },
    })
  }

  // Get all available pool members with user info
  async getAvailablePoolMembers(poolId: string): Promise<
    {
      id: string
      userId: string
      maxInterviewsPerDay: number
      maxInterviewsPerWeek: number
      user: {
        id: string
        name: string | null
        email: string
        timezone: { id: string; code: string; label: string; utcOffset: string }
      }
    }[]
  > {
    return this.prisma.interviewerPoolMember.findMany({
      where: {
        poolId,
        isAvailable: true,
        deletedAt: null,
      },
      select: {
        id: true,
        userId: true,
        maxInterviewsPerDay: true,
        maxInterviewsPerWeek: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            timezone: {
              select: {
                id: true,
                code: true,
                label: true,
                utcOffset: true,
              },
            },
          },
        },
      },
    })
  }
}
