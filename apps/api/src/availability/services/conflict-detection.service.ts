import { Inject, Injectable } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { AvailabilityRepository } from "../repositories/availability.repository"

export interface ConflictCheckResult {
  isAvailable: boolean
  conflicts: ConflictDetail[]
}

export interface ConflictDetail {
  type: "BLOCKED_TIME" | "SCHEDULED_INTERVIEW" | "OUTSIDE_AVAILABILITY" | "CAPACITY_LIMIT"
  message: string
  details?: Record<string, unknown>
}

export interface CapacityCheckResult {
  isWithinLimits: boolean
  dailyCount: number
  dailyLimit: number
  weeklyCount: number
  weeklyLimit: number
}

@Injectable()
export class ConflictDetectionService {
  constructor(
    @Inject(getLoggerToken(ConflictDetectionService.name))
    private readonly logger: CrocovaLogger,
    private readonly availabilityRepository: AvailabilityRepository
  ) {}

  /**
   * Build capacity limit conflicts from capacity check result
   */
  private buildCapacityConflicts(capacityCheck: CapacityCheckResult): ConflictDetail[] {
    const conflicts: ConflictDetail[] = []
    if (capacityCheck.dailyCount >= capacityCheck.dailyLimit) {
      conflicts.push({
        type: "CAPACITY_LIMIT",
        message: `Daily interview limit reached (${capacityCheck.dailyCount}/${capacityCheck.dailyLimit})`,
        details: { dailyCount: capacityCheck.dailyCount, dailyLimit: capacityCheck.dailyLimit },
      })
    }
    if (capacityCheck.weeklyCount >= capacityCheck.weeklyLimit) {
      conflicts.push({
        type: "CAPACITY_LIMIT",
        message: `Weekly interview limit reached (${capacityCheck.weeklyCount}/${capacityCheck.weeklyLimit})`,
        details: { weeklyCount: capacityCheck.weeklyCount, weeklyLimit: capacityCheck.weeklyLimit },
      })
    }
    return conflicts
  }

  /**
   * Find conflicts from blocked times that overlap with the requested slot
   */
  private findBlockedTimeConflicts(
    blockedTimes: { startTime: Date; endTime: Date; reason: string | null }[],
    startTime: Date,
    endTime: Date
  ): ConflictDetail[] {
    return blockedTimes
      .filter((bt) => startTime < bt.endTime && endTime > bt.startTime)
      .map((bt) => ({
        type: "BLOCKED_TIME" as const,
        message: bt.reason || "Time is blocked",
        details: { blockedFrom: bt.startTime, blockedTo: bt.endTime, reason: bt.reason },
      }))
  }

  /**
   * Find conflicts from scheduled interviews that overlap with the requested slot
   */
  private findScheduledInterviewConflicts(
    scheduledInterviews: { id: string; scheduledAt: Date; duration: number }[],
    startTime: Date,
    endTime: Date
  ): ConflictDetail[] {
    return scheduledInterviews
      .filter((interview) => {
        const interviewEnd = new Date(
          interview.scheduledAt.getTime() + interview.duration * 60 * 1000
        )
        return startTime < interviewEnd && endTime > interview.scheduledAt
      })
      .map((interview) => ({
        type: "SCHEDULED_INTERVIEW" as const,
        message: "Conflicts with existing interview",
        details: {
          interviewId: interview.id,
          scheduledAt: interview.scheduledAt,
          duration: interview.duration,
        },
      }))
  }

  /**
   * Check if a slot is available for a specific member
   */
  async checkSlotAvailability(
    memberId: string,
    startTime: Date,
    endTime: Date
  ): Promise<ConflictCheckResult> {
    // Get member info with limits
    const member = await this.availabilityRepository.getPoolMemberWithLimits(memberId)
    if (!member) {
      return {
        isAvailable: false,
        conflicts: [{ type: "OUTSIDE_AVAILABILITY", message: "Member not found" }],
      }
    }

    if (!member.isAvailable) {
      return {
        isAvailable: false,
        conflicts: [{ type: "OUTSIDE_AVAILABILITY", message: "Member is not available" }],
      }
    }

    const conflicts: ConflictDetail[] = []

    // Check capacity limits
    const capacityCheck = await this.checkCapacityLimits(memberId, startTime)
    if (!capacityCheck.isWithinLimits) {
      conflicts.push(...this.buildCapacityConflicts(capacityCheck))
    }

    // Check blocked times
    const blockedTimes = await this.availabilityRepository.findBlockedTimesInRange(
      [memberId],
      startTime,
      endTime
    )
    conflicts.push(...this.findBlockedTimeConflicts(blockedTimes, startTime, endTime))

    // Check existing scheduled interviews
    const scheduledInterviews = await this.availabilityRepository.getScheduledInterviewsInRange(
      [memberId],
      startTime,
      endTime
    )
    conflicts.push(...this.findScheduledInterviewConflicts(scheduledInterviews, startTime, endTime))

    // Check if within availability windows
    const availabilities = await this.availabilityRepository.findAvailabilitiesByMember(memberId)
    const dayOfWeek = startTime.getDay()
    const timeStr = startTime.toTimeString().slice(0, 5) // HH:mm
    const endTimeStr = endTime.toTimeString().slice(0, 5)

    const matchingWindow = availabilities.find((a) => {
      if (a.dayOfWeek !== dayOfWeek) return false
      return timeStr >= a.startTime && endTimeStr <= a.endTime
    })

    if (!matchingWindow) {
      conflicts.push({
        type: "OUTSIDE_AVAILABILITY",
        message: "Time is outside availability windows",
        details: {
          requestedDay: dayOfWeek,
          requestedTime: timeStr,
          availableWindows: availabilities
            .filter((a) => a.dayOfWeek === dayOfWeek)
            .map((a) => `${a.startTime}-${a.endTime}`),
        },
      })
    }

    return {
      isAvailable: conflicts.length === 0,
      conflicts,
    }
  }

  /**
   * Check capacity limits for a member on a specific date
   */
  async checkCapacityLimits(memberId: string, date: Date): Promise<CapacityCheckResult> {
    const member = await this.availabilityRepository.getPoolMemberWithLimits(memberId)
    if (!member) {
      return {
        isWithinLimits: false,
        dailyCount: 0,
        dailyLimit: 0,
        weeklyCount: 0,
        weeklyLimit: 0,
      }
    }

    const [dailyCount, weeklyCount] = await Promise.all([
      this.availabilityRepository.getMemberInterviewCountForDay(memberId, date),
      this.availabilityRepository.getMemberInterviewCountForWeek(memberId, date),
    ])

    const isWithinLimits =
      dailyCount < member.maxInterviewsPerDay && weeklyCount < member.maxInterviewsPerWeek

    return {
      isWithinLimits,
      dailyCount,
      dailyLimit: member.maxInterviewsPerDay,
      weeklyCount,
      weeklyLimit: member.maxInterviewsPerWeek,
    }
  }

  /**
   * Validate scheduling for a pool - checks all potential interviewers
   */
  // eslint-disable-next-line crocova/no-unused-service-methods -- Used in scheduling flow
  async validateSchedulingForPool(
    poolId: string,
    startTime: Date,
    endTime: Date
  ): Promise<{
    canSchedule: boolean
    availableMembers: string[]
    memberConflicts: Map<string, ConflictDetail[]>
  }> {
    const availabilities = await this.availabilityRepository.findAvailabilitiesByPool(poolId)

    const memberIds = [...new Set(availabilities.map((a) => a.memberId))]
    const availableMembers: string[] = []
    const memberConflicts = new Map<string, ConflictDetail[]>()

    for (const memberId of memberIds) {
      const result = await this.checkSlotAvailability(memberId, startTime, endTime)
      if (result.isAvailable) {
        availableMembers.push(memberId)
      } else {
        memberConflicts.set(memberId, result.conflicts)
      }
    }

    this.logger.log("Validated scheduling for pool", {
      poolId,
      startTime,
      endTime,
      availableMemberCount: availableMembers.length,
      totalMembers: memberIds.length,
    })

    return {
      canSchedule: availableMembers.length > 0,
      availableMembers,
      memberConflicts,
    }
  }
}
