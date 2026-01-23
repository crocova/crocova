import { Inject, Injectable } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { AvailabilityRepository } from "../repositories/availability.repository"

export interface AvailabilityValidationResult {
  available: boolean
  reason?: string
  details?: Record<string, unknown>
}

/**
 * Service for validating interviewer availability during scheduling.
 * Checks availability windows, blocked times, and existing interview conflicts.
 */
@Injectable()
export class AvailabilityValidationService {
  constructor(
    @Inject(getLoggerToken(AvailabilityValidationService.name))
    private readonly logger: CrocovaLogger,
    private readonly availabilityRepository: AvailabilityRepository
  ) {}

  /**
   * Validate that an interviewer is available for a specific time slot.
   * Returns { available: true } if the slot is available, or
   * { available: false, reason: '...' } if there's a conflict.
   */
  async validateInterviewerAvailability(
    userId: string,
    startTime: Date,
    endTime: Date,
    timezone: string = "UTC"
  ): Promise<AvailabilityValidationResult> {
    this.logger.debug("Validating interviewer availability", {
      userId,
      startTime,
      endTime,
      timezone,
    })

    // 1. Check availability windows for day of week
    const availabilityCheck = await this.checkAvailabilityWindows(userId, startTime, endTime)
    if (!availabilityCheck.available) {
      return availabilityCheck
    }

    // 2. Check blocked times
    const blockedTimeCheck = await this.checkBlockedTimes(userId, startTime, endTime)
    if (!blockedTimeCheck.available) {
      return blockedTimeCheck
    }

    // 3. Check existing interviews
    const conflictCheck = await this.checkExistingInterviews(userId, startTime, endTime)
    if (!conflictCheck.available) {
      return conflictCheck
    }

    return { available: true }
  }

  /**
   * Validate availability for multiple interviewers.
   * Returns the first unavailable result, or { available: true } if all are available.
   */
  async validateMultipleInterviewers(
    userIds: string[],
    startTime: Date,
    endTime: Date,
    timezone: string = "UTC"
  ): Promise<AvailabilityValidationResult & { unavailableUserId?: string }> {
    for (const userId of userIds) {
      const result = await this.validateInterviewerAvailability(
        userId,
        startTime,
        endTime,
        timezone
      )
      if (!result.available) {
        return {
          ...result,
          unavailableUserId: userId,
        }
      }
    }

    return { available: true }
  }

  /**
   * Check if the requested time is within the interviewer's availability windows.
   */
  private async checkAvailabilityWindows(
    userId: string,
    startTime: Date,
    endTime: Date
  ): Promise<AvailabilityValidationResult> {
    // Get the user's pool memberships to find their availability windows
    const memberships = await this.availabilityRepository.getPoolMembershipsByUserId(userId)

    if (memberships.length === 0) {
      // No pool membership - user has no configured availability
      // For now, we'll allow this as a permissive default (they may be added directly)
      this.logger.debug("User has no pool membership, allowing scheduling", { userId })
      return { available: true }
    }

    // Get availability windows from the first membership (they should be the same across pools)
    const memberId = memberships[0].id
    const availabilities = await this.availabilityRepository.findAvailabilitiesByMember(memberId)

    if (availabilities.length === 0) {
      // No explicit availability configured - assume 9-5 M-F as default
      // Check if the requested time falls within default hours
      const dayOfWeek = startTime.getDay()

      // Default: Monday (1) through Friday (5), 9 AM - 5 PM
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        return {
          available: false,
          reason: "Outside availability hours (weekends)",
          details: { dayOfWeek },
        }
      }

      const hour = startTime.getHours()
      const endHour = endTime.getHours()

      if (hour < 9 || endHour > 17 || (endHour === 17 && endTime.getMinutes() > 0)) {
        return {
          available: false,
          reason: "Outside availability hours (default 9 AM - 5 PM)",
          details: { startHour: hour, endHour },
        }
      }

      return { available: true }
    }

    // Check if the requested time falls within any availability window
    const dayOfWeek = startTime.getDay()
    const dayWindows = availabilities.filter((a) => a.dayOfWeek === dayOfWeek)

    if (dayWindows.length === 0) {
      return {
        available: false,
        reason: "No availability configured for this day",
        details: { dayOfWeek, requestedDate: startTime.toISOString() },
      }
    }

    // Check if the time falls within any window
    const requestStartTime = this.formatTime(startTime)
    const requestEndTime = this.formatTime(endTime)

    const isWithinWindow = dayWindows.some((window) => {
      return requestStartTime >= window.startTime && requestEndTime <= window.endTime
    })

    if (!isWithinWindow) {
      return {
        available: false,
        reason: "Outside configured availability hours",
        details: {
          requestedTime: `${requestStartTime} - ${requestEndTime}`,
          availableWindows: dayWindows.map((w) => `${w.startTime} - ${w.endTime}`),
        },
      }
    }

    return { available: true }
  }

  /**
   * Check if the requested time conflicts with any blocked times.
   */
  private async checkBlockedTimes(
    userId: string,
    startTime: Date,
    endTime: Date
  ): Promise<AvailabilityValidationResult> {
    const blockedTimes = await this.availabilityRepository.findBlockedTimesForUserIds(
      [userId],
      startTime,
      endTime
    )

    if (blockedTimes.length === 0) {
      return { available: true }
    }

    // Check for overlaps
    for (const blocked of blockedTimes) {
      if (startTime < blocked.endTime && endTime > blocked.startTime) {
        return {
          available: false,
          reason: "Conflicts with blocked time",
          details: {
            blockedStart: blocked.startTime,
            blockedEnd: blocked.endTime,
            blockedReason: blocked.reason,
          },
        }
      }
    }

    return { available: true }
  }

  /**
   * Check if the requested time conflicts with existing scheduled interviews.
   */
  private async checkExistingInterviews(
    userId: string,
    startTime: Date,
    endTime: Date
  ): Promise<AvailabilityValidationResult> {
    const interviews = await this.availabilityRepository.getScheduledInterviewsForUserIds(
      [userId],
      startTime,
      endTime
    )

    if (interviews.length === 0) {
      return { available: true }
    }

    // Check for overlaps
    for (const interview of interviews) {
      const interviewEnd = new Date(
        interview.scheduledAt.getTime() + interview.duration * 60 * 1000
      )

      if (startTime < interviewEnd && endTime > interview.scheduledAt) {
        return {
          available: false,
          reason: "Conflicts with existing interview",
          details: {
            conflictingInterviewId: interview.id,
            interviewStart: interview.scheduledAt,
            interviewEnd,
          },
        }
      }
    }

    return { available: true }
  }

  /**
   * Format a Date to HH:MM string for comparison with availability windows.
   */
  private formatTime(date: Date): string {
    const hours = date.getHours().toString().padStart(2, "0")
    const minutes = date.getMinutes().toString().padStart(2, "0")
    return `${hours}:${minutes}`
  }
}
