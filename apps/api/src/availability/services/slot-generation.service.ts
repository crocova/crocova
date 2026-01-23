import { Inject, Injectable, NotFoundException } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { GoogleCalendarService } from "../../calendar/google-calendar.service"
import { InterviewerPoolsService } from "../../interviewer-pools/services/interviewer-pools.service"
import { SchedulingRepository } from "../../scheduling/repositories/scheduling.repository"
import { AvailableSlotDto, InterviewerAvailabilityDto } from "../dto/availability.dto"
import { GetAvailableSlotsQueryDto, GetBookingSlotsQueryDto } from "../dto/get-available-slots.dto"
import { AvailabilityRepository } from "../repositories/availability.repository"

interface TimeSlot {
  startTime: Date
  endTime: Date
}

interface MemberInfo {
  memberId: string
  userId: string
  userName: string | null
  userEmail: string
  maxInterviewsPerDay: number
  maxInterviewsPerWeek: number
}

interface InterviewCounts {
  dailyCounts: Map<string, Map<string, number>>
  weeklyCounts: Map<string, Map<string, number>>
}

@Injectable()
export class SlotGenerationService {
  constructor(
    @Inject(getLoggerToken(SlotGenerationService.name))
    private readonly logger: CrocovaLogger,
    private readonly availabilityRepository: AvailabilityRepository,
    private readonly schedulingRepository: SchedulingRepository,
    private readonly poolsService: InterviewerPoolsService,
    private readonly googleCalendarService: GoogleCalendarService
  ) {}

  /**
   * Check if a slot conflicts with any blocked times or scheduled interviews
   */
  private isSlotConflicting(
    slotStart: Date,
    slotEnd: Date,
    blockedTimes: TimeSlot[],
    scheduledInterviews: { startTime: Date; endTime: Date }[]
  ): boolean {
    const isBlocked = blockedTimes.some((bt) => slotStart < bt.endTime && slotEnd > bt.startTime)
    if (isBlocked) return true

    const isScheduled = scheduledInterviews.some(
      (si) => slotStart < si.endTime && slotEnd > si.startTime
    )
    return isScheduled
  }

  /**
   * Get availability info for a participant (memberId, memberInfo, windows)
   */
  private async getParticipantAvailabilityInfo(
    userId: string,
    timezone: string
  ): Promise<{ memberId: string; info: MemberInfo; windows: InterviewerAvailabilityDto[] } | null> {
    const memberships = await this.availabilityRepository.getPoolMembershipsByUserId(userId)

    if (memberships.length === 0) {
      // User has no pool membership - create synthetic entry with default availability
      const memberId = `user-${userId}`
      return {
        memberId,
        info: {
          memberId,
          userId,
          userName: null,
          userEmail: "",
          maxInterviewsPerDay: 4,
          maxInterviewsPerWeek: 15,
        },
        windows: this.getDefaultAvailabilityWindows(memberId, timezone),
      }
    }

    // Use the first membership for this user
    const membership = memberships[0]
    const memberId = membership.id
    const availabilities = await this.availabilityRepository.findAvailabilitiesByMember(memberId)

    const memberInfo: MemberInfo = {
      memberId,
      userId: membership.userId,
      userName: membership.user.name,
      userEmail: membership.user.email,
      maxInterviewsPerDay: membership.maxInterviewsPerDay,
      maxInterviewsPerWeek: membership.maxInterviewsPerWeek,
    }

    if (availabilities.length > 0) {
      return { memberId, info: memberInfo, windows: availabilities }
    }

    // No explicit availability - use defaults
    const memberTimezone = membership.user.timezone?.code || timezone
    return {
      memberId,
      info: memberInfo,
      windows: this.getDefaultAvailabilityWindows(memberId, memberTimezone),
    }
  }

  /**
   * Generate slots within a single availability window for a specific day
   */
  private generateSlotsForWindow(params: {
    window: InterviewerAvailabilityDto
    currentDay: Date
    startDate: Date
    endDate: Date
    durationMinutes: number
    slotInterval: number
    memberId: string
    memberInfo: MemberInfo
    allBlockedTimes: TimeSlot[]
    scheduledInterviews: { startTime: Date; endTime: Date }[]
  }): AvailableSlotDto[] {
    const {
      window,
      currentDay,
      startDate,
      endDate,
      durationMinutes,
      slotInterval,
      memberId,
      memberInfo,
      allBlockedTimes,
      scheduledInterviews,
    } = params

    const slots: AvailableSlotDto[] = []

    // Parse start and end times
    const [startHour, startMin] = window.startTime.split(":").map(Number)
    const [endHour, endMin] = window.endTime.split(":").map(Number)

    const windowStart = new Date(currentDay)
    windowStart.setHours(startHour, startMin, 0, 0)

    const windowEnd = new Date(currentDay)
    windowEnd.setHours(endHour, endMin, 0, 0)

    // Skip if window is entirely in the past
    if (windowEnd < startDate) return slots

    // Generate slots within this window
    const slotStart = new Date(Math.max(windowStart.getTime(), startDate.getTime()))
    // Round up to next slot interval
    const minutes = slotStart.getMinutes()
    const roundedMinutes = Math.ceil(minutes / slotInterval) * slotInterval
    slotStart.setMinutes(roundedMinutes, 0, 0)

    const now = new Date()
    while (slotStart < windowEnd && slotStart < endDate) {
      const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60 * 1000)

      // Check if slot fits within window
      if (slotEnd > windowEnd) break

      // Check if slot is in the future and not conflicting
      if (
        slotStart > now &&
        !this.isSlotConflicting(slotStart, slotEnd, allBlockedTimes, scheduledInterviews)
      ) {
        slots.push({
          startTime: new Date(slotStart),
          endTime: new Date(slotEnd),
          memberId,
          interviewerId: memberInfo.userId,
          interviewerName: memberInfo.userName || memberInfo.userEmail,
          interviewerEmail: memberInfo.userEmail,
        })
      }

      // Move to next slot interval
      slotStart.setMinutes(slotStart.getMinutes() + slotInterval)
    }

    return slots
  }

  /**
   * Get available slots for a pool within a date range
   */
  async getAvailableSlots(
    organizationId: string,
    query: GetAvailableSlotsQueryDto
  ): Promise<AvailableSlotDto[]> {
    const { poolId, startDate, endDate, duration, timezone } = query

    if (!poolId) {
      throw new NotFoundException("Pool ID is required")
    }

    // Verify pool belongs to organization
    const pool = await this.poolsService.findById(poolId)
    if (!pool || pool.organizationId !== organizationId) {
      throw new NotFoundException("Interviewer pool not found")
    }

    return this.generateSlots({
      poolId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      durationMinutes: duration,
      timezone: timezone || "UTC",
    })
  }

  /**
   * Get available slots for a booking token (public booking)
   */
  async getBookingSlots(
    bookingToken: string,
    query: GetBookingSlotsQueryDto
  ): Promise<AvailableSlotDto[]> {
    // Get interview by booking token
    const interview = await this.schedulingRepository.findByBookingToken(bookingToken)
    if (!interview) {
      throw new NotFoundException("Booking not found")
    }

    // Calculate date range, respecting schedulingWindowDays if set
    const startDate = new Date(query.startDate)
    let endDate = query.endDate ? new Date(query.endDate) : this.addDays(startDate, 14)

    // Enforce scheduling window if configured on the interview (from template)
    const schedulingWindowDays = interview.schedulingWindowDays
    if (schedulingWindowDays !== null && schedulingWindowDays !== undefined) {
      const maxDate = this.addDays(new Date(), Math.max(0, schedulingWindowDays))
      if (endDate > maxDate) {
        this.logger.debug("Limiting end date to scheduling window", {
          requestedEndDate: endDate,
          maxDate,
          schedulingWindowDays,
        })
        endDate = maxDate
      }
    }

    // Get buffer minutes from interview (from template)
    const bufferMinutes = interview.bufferMinutes || 0

    // Get participants' member IDs
    const participantUserIds = interview.participants.map((p) => p.userId)

    // Generate slots for these specific interviewers
    return this.generateSlotsForParticipants({
      participantUserIds,
      organizationId: interview.organizationId,
      startDate,
      endDate,
      durationMinutes: interview.duration,
      timezone: query.timezone || interview.timezone || "UTC",
      bufferMinutes,
    })
  }

  private async generateSlots(params: {
    poolId: string
    startDate: Date
    endDate: Date
    durationMinutes: number
    timezone: string
  }): Promise<AvailableSlotDto[]> {
    const { poolId, startDate, endDate, durationMinutes, timezone } = params

    // Get all availabilities for the pool
    const availabilities = await this.availabilityRepository.findAvailabilitiesByPool(poolId)

    // Get all available pool members (including those without explicit availability)
    const allMembers = await this.availabilityRepository.getAvailablePoolMembers(poolId)

    // Group availabilities by member
    const memberAvailabilities = new Map<
      string,
      {
        info: MemberInfo
        windows: InterviewerAvailabilityDto[]
      }
    >()

    // First, add members with explicit availability windows
    for (const av of availabilities) {
      const existing = memberAvailabilities.get(av.memberId)
      if (existing) {
        existing.windows.push(av)
      } else {
        const memberInfo = await this.availabilityRepository.getPoolMemberWithLimits(av.memberId)
        if (memberInfo && memberInfo.isAvailable) {
          memberAvailabilities.set(av.memberId, {
            info: {
              memberId: av.memberId,
              userId: memberInfo.userId,
              userName: av.member.user.name,
              userEmail: av.member.user.email,
              maxInterviewsPerDay: memberInfo.maxInterviewsPerDay,
              maxInterviewsPerWeek: memberInfo.maxInterviewsPerWeek,
            },
            windows: [av],
          })
        }
      }
    }

    // Add members without explicit availability but with timezone set (use default 9-5)
    for (const member of allMembers) {
      if (!memberAvailabilities.has(member.id)) {
        // Use member's timezone or fall back to request timezone
        const memberTimezone = member.user.timezone?.code || timezone
        const defaultWindows = this.getDefaultAvailabilityWindows(member.id, memberTimezone)

        memberAvailabilities.set(member.id, {
          info: {
            memberId: member.id,
            userId: member.userId,
            userName: member.user.name,
            userEmail: member.user.email,
            maxInterviewsPerDay: member.maxInterviewsPerDay,
            maxInterviewsPerWeek: member.maxInterviewsPerWeek,
          },
          windows: defaultWindows,
        })

        this.logger.debug(
          `Using default 9-5 availability for member ${member.id} (${member.user.email})`,
          { timezone: memberTimezone }
        )
      }
    }

    // If no members available, return empty
    if (memberAvailabilities.size === 0) {
      return []
    }

    // Get all member IDs for blocked time and interview queries
    const memberIds = Array.from(memberAvailabilities.keys())

    // Get blocked times and scheduled interviews for all members in range
    const [blockedTimes, scheduledInterviews] = await Promise.all([
      this.availabilityRepository.findBlockedTimesInRange(memberIds, startDate, endDate),
      this.getScheduledInterviewsInRange(memberIds, startDate, endDate),
    ])

    // Group blocked times by member
    const memberBlockedTimes = new Map<string, TimeSlot[]>()
    for (const bt of blockedTimes) {
      const existing = memberBlockedTimes.get(bt.memberId) || []
      existing.push({ startTime: bt.startTime, endTime: bt.endTime })
      memberBlockedTimes.set(bt.memberId, existing)
    }

    // Generate slots for each member
    const allSlots: AvailableSlotDto[] = []

    for (const [memberId, { info, windows }] of memberAvailabilities) {
      const memberBlocked = memberBlockedTimes.get(memberId) || []
      const memberScheduled = scheduledInterviews.filter((i) =>
        i.participantUserIds.includes(info.userId)
      )

      const slots = await this.generateMemberSlots({
        memberId,
        memberInfo: info,
        availabilityWindows: windows,
        blockedTimes: memberBlocked,
        scheduledInterviews: memberScheduled,
        startDate,
        endDate,
        durationMinutes,
        timezone,
      })

      allSlots.push(...slots)
    }

    // Sort by start time
    allSlots.sort((a, b) => a.startTime.getTime() - b.startTime.getTime())

    return allSlots
  }

  /**
   * Build member availabilities map from batch query result
   */
  private buildMemberAvailabilitiesMap(
    membersWithAvailabilities: Awaited<
      ReturnType<typeof this.availabilityRepository.findMembersWithAvailabilitiesByUserIds>
    >,
    participantUserIds: string[],
    timezone: string
  ): Map<string, { info: MemberInfo; windows: InterviewerAvailabilityDto[] }> {
    const memberAvailabilities = new Map<
      string,
      { info: MemberInfo; windows: InterviewerAvailabilityDto[] }
    >()
    const userIdsWithMembership = new Set<string>()

    for (const member of membersWithAvailabilities) {
      // Skip duplicate memberships for users who belong to multiple pools
      if (userIdsWithMembership.has(member.userId)) {
        continue
      }
      userIdsWithMembership.add(member.userId)

      const memberInfo: MemberInfo = {
        memberId: member.id,
        userId: member.userId,
        userName: member.user.name,
        userEmail: member.user.email,
        maxInterviewsPerDay: member.maxInterviewsPerDay,
        maxInterviewsPerWeek: member.maxInterviewsPerWeek,
      }

      const windows: InterviewerAvailabilityDto[] =
        member.availabilities.length > 0
          ? member.availabilities.map((a) => ({
              id: a.id,
              memberId: a.memberId,
              dayOfWeek: a.dayOfWeek,
              startTime: a.startTime,
              endTime: a.endTime,
              timezone: a.timezone,
              isRecurring: a.isRecurring,
              effectiveFrom: a.effectiveFrom,
              effectiveTo: a.effectiveTo,
              createdAt: a.createdAt,
              updatedAt: a.updatedAt,
            }))
          : this.getDefaultAvailabilityWindows(member.id, member.user.timezone?.code || timezone)

      memberAvailabilities.set(member.id, { info: memberInfo, windows })
    }

    // Add synthetic entries for users without pool membership
    for (const userId of participantUserIds) {
      if (!userIdsWithMembership.has(userId)) {
        const syntheticMemberId = `user-${userId}`
        memberAvailabilities.set(syntheticMemberId, {
          info: {
            memberId: syntheticMemberId,
            userId,
            userName: null,
            userEmail: "",
            maxInterviewsPerDay: 4,
            maxInterviewsPerWeek: 15,
          },
          windows: this.getDefaultAvailabilityWindows(syntheticMemberId, timezone),
        })
      }
    }

    return memberAvailabilities
  }

  /**
   * Build lookup maps for blocked times and scheduled interviews
   */
  private buildScheduleLookupMaps(
    blockedTimes: { memberId: string; startTime: Date; endTime: Date }[],
    scheduledInterviews: { startTime: Date; endTime: Date; participantUserIds: string[] }[]
  ): {
    memberBlockedTimes: Map<string, TimeSlot[]>
    scheduledByUser: Map<string, { startTime: Date; endTime: Date }[]>
  } {
    const memberBlockedTimes = new Map<string, TimeSlot[]>()
    for (const bt of blockedTimes) {
      const existing = memberBlockedTimes.get(bt.memberId) || []
      existing.push({ startTime: bt.startTime, endTime: bt.endTime })
      memberBlockedTimes.set(bt.memberId, existing)
    }

    const scheduledByUser = new Map<string, { startTime: Date; endTime: Date }[]>()
    for (const interview of scheduledInterviews) {
      for (const participantUserId of interview.participantUserIds) {
        if (!scheduledByUser.has(participantUserId)) {
          scheduledByUser.set(participantUserId, [])
        }
        scheduledByUser.get(participantUserId)!.push({
          startTime: interview.startTime,
          endTime: interview.endTime,
        })
      }
    }

    return { memberBlockedTimes, scheduledByUser }
  }

  /**
   * Filter slots to find common availability for multi-participant interviews.
   * Uses Set to count unique interviewers instead of array length to avoid
   * counting duplicate slots from overlapping availability windows.
   */
  private filterCommonSlots(
    allSlots: AvailableSlotDto[],
    participantCount: number
  ): AvailableSlotDto[] {
    const slotsByTime = new Map<string, AvailableSlotDto[]>()
    for (const slot of allSlots) {
      const key = slot.startTime.toISOString()
      const existing = slotsByTime.get(key) || []
      existing.push(slot)
      slotsByTime.set(key, existing)
    }

    const commonSlots: AvailableSlotDto[] = []
    for (const [, slots] of slotsByTime) {
      // Use Set to count unique interviewers to avoid counting duplicates
      // from overlapping availability windows for the same interviewer
      const uniqueInterviewerIds = new Set(slots.map((s) => s.interviewerId))
      if (uniqueInterviewerIds.size >= participantCount) {
        commonSlots.push(slots[0])
      }
    }

    return commonSlots.sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
  }

  private async generateSlotsForParticipants(params: {
    participantUserIds: string[]
    organizationId: string
    startDate: Date
    endDate: Date
    durationMinutes: number
    timezone: string
    bufferMinutes?: number
  }): Promise<AvailableSlotDto[]> {
    const {
      participantUserIds,
      startDate,
      endDate,
      durationMinutes,
      timezone,
      bufferMinutes = 0,
    } = params
    const timings: Record<string, number> = {}
    const totalStart = performance.now()

    this.logger.log("Generating booking slots for participants (optimized)", {
      participantCount: participantUserIds.length,
      startDate,
      endDate,
    })

    // FULLY PARALLEL: Run ALL database queries at once using userIds directly
    // This eliminates the sequential pattern where we waited for members before querying schedules
    let stepStart = performance.now()
    // Expand startDate backward by bufferMinutes to capture interviews that overlap due to buffer
    const interviewQueryStartDate = new Date(startDate.getTime() - bufferMinutes * 60 * 1000)
    const [membersWithAvailabilities, blockedTimes, scheduledInterviewsRaw, interviewCounts] =
      await Promise.all([
        this.availabilityRepository.findMembersWithAvailabilitiesByUserIds(participantUserIds),
        this.availabilityRepository.findBlockedTimesForUserIds(
          participantUserIds,
          startDate,
          endDate
        ),
        this.availabilityRepository.getScheduledInterviewsForUserIds(
          participantUserIds,
          interviewQueryStartDate,
          endDate
        ),
        this.availabilityRepository.getInterviewCountsByDateRange(
          participantUserIds,
          startDate,
          endDate
        ),
      ])
    timings["1_parallelDbFetch"] = performance.now() - stepStart

    // Convert scheduled interviews to time slot format (with buffer for conflict detection)
    const scheduledInterviews = this.convertInterviewsToTimeSlots(
      scheduledInterviewsRaw,
      bufferMinutes
    )

    // Build member availabilities map
    stepStart = performance.now()
    const memberAvailabilities = this.buildMemberAvailabilitiesMap(
      membersWithAvailabilities,
      participantUserIds,
      timezone
    )
    timings["2_buildMemberMap"] = performance.now() - stepStart

    if (memberAvailabilities.size === 0) {
      this.logger.warn("No available participants found")
      return []
    }

    // PARALLEL: Fetch all Google Calendar busy times at once
    stepStart = performance.now()
    const calendarBusyTimesResults = await Promise.all(
      Array.from(memberAvailabilities.values()).map((m) =>
        this.getGoogleCalendarBusyTimes(m.info.userId, startDate, endDate, timezone)
      )
    )
    timings["3_googleCalendar"] = performance.now() - stepStart

    const calendarBusyTimesMap = new Map<string, TimeSlot[]>(
      Array.from(memberAvailabilities.keys()).map((memberId, index) => [
        memberId,
        calendarBusyTimesResults[index],
      ])
    )

    // Build lookup maps
    stepStart = performance.now()
    const { memberBlockedTimes, scheduledByUser } = this.buildScheduleLookupMaps(
      blockedTimes,
      scheduledInterviews
    )
    timings["4_buildLookupMaps"] = performance.now() - stepStart

    // Generate slots for each member (no more queries inside!)
    stepStart = performance.now()
    const allSlots: AvailableSlotDto[] = []
    for (const [memberId, { info, windows }] of memberAvailabilities) {
      const slots = this.generateMemberSlotsOptimized({
        memberId,
        memberInfo: info,
        availabilityWindows: windows,
        blockedTimes: memberBlockedTimes.get(memberId) || [],
        scheduledInterviews: scheduledByUser.get(info.userId) || [],
        calendarBusyTimes: calendarBusyTimesMap.get(memberId) || [],
        interviewCounts,
        startDate,
        endDate,
        durationMinutes,
      })
      allSlots.push(...slots)
    }
    timings["5_generateSlots"] = performance.now() - stepStart

    // For multi-participant interviews, find common slots
    if (participantUserIds.length > 1) {
      stepStart = performance.now()
      const result = this.filterCommonSlots(allSlots, participantUserIds.length)
      timings["6_filterCommon"] = performance.now() - stepStart
      timings["TOTAL"] = performance.now() - totalStart

      this.logger.log("Slot generation timing breakdown (ms)", timings)
      return result
    }

    stepStart = performance.now()
    const result = [...allSlots].sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
    timings["6_sortSlots"] = performance.now() - stepStart
    timings["TOTAL"] = performance.now() - totalStart

    this.logger.log("Slot generation timing breakdown (ms)", timings)
    return result
  }

  private async generateMemberSlots(params: {
    memberId: string
    memberInfo: MemberInfo
    availabilityWindows: InterviewerAvailabilityDto[]
    blockedTimes: TimeSlot[]
    scheduledInterviews: { startTime: Date; endTime: Date; participantUserIds: string[] }[]
    startDate: Date
    endDate: Date
    durationMinutes: number
    timezone: string
  }): Promise<AvailableSlotDto[]> {
    const {
      memberId,
      memberInfo,
      availabilityWindows,
      blockedTimes,
      scheduledInterviews,
      startDate,
      endDate,
      durationMinutes,
      timezone,
    } = params

    // Fetch Google Calendar busy times for this member
    const calendarBusyTimes = await this.getGoogleCalendarBusyTimes(
      memberInfo.userId,
      startDate,
      endDate,
      timezone
    )

    // Combine manual blocked times with calendar busy times
    const allBlockedTimes = [...blockedTimes, ...calendarBusyTimes]

    const slots: AvailableSlotDto[] = []
    const slotInterval = 30 // Generate slots at 30-minute intervals

    // Iterate through each day in the range
    const currentDay = new Date(startDate)
    currentDay.setHours(0, 0, 0, 0)

    while (currentDay < endDate) {
      const dayOfWeek = currentDay.getDay()

      // Check capacity limits for this day
      const dayCount = await this.availabilityRepository.getMemberInterviewCountForDay(
        memberId,
        currentDay
      )
      if (dayCount >= memberInfo.maxInterviewsPerDay) {
        currentDay.setDate(currentDay.getDate() + 1)
        continue
      }

      // Check weekly limits
      const weekCount = await this.availabilityRepository.getMemberInterviewCountForWeek(
        memberId,
        currentDay
      )
      if (weekCount >= memberInfo.maxInterviewsPerWeek) {
        // Skip to next week
        const daysUntilNextWeek = 7 - currentDay.getDay()
        currentDay.setDate(currentDay.getDate() + daysUntilNextWeek)
        continue
      }

      // Find availability windows for this day and generate slots
      const dayWindows = availabilityWindows.filter((w) => w.dayOfWeek === dayOfWeek)

      for (const window of dayWindows) {
        const windowSlots = this.generateSlotsForWindow({
          window,
          currentDay: new Date(currentDay),
          startDate,
          endDate,
          durationMinutes,
          slotInterval,
          memberId,
          memberInfo,
          allBlockedTimes,
          scheduledInterviews,
        })
        slots.push(...windowSlots)
      }

      currentDay.setDate(currentDay.getDate() + 1)
    }

    return slots
  }

  /**
   * OPTIMIZED: Generate slots using pre-fetched data (no database queries inside)
   * Uses interview counts from batch query instead of individual queries per day
   */
  private generateMemberSlotsOptimized(params: {
    memberId: string
    memberInfo: MemberInfo
    availabilityWindows: InterviewerAvailabilityDto[]
    blockedTimes: TimeSlot[]
    scheduledInterviews: { startTime: Date; endTime: Date }[]
    calendarBusyTimes: TimeSlot[]
    interviewCounts: InterviewCounts
    startDate: Date
    endDate: Date
    durationMinutes: number
  }): AvailableSlotDto[] {
    const {
      memberId,
      memberInfo,
      availabilityWindows,
      blockedTimes,
      scheduledInterviews,
      calendarBusyTimes,
      interviewCounts,
      startDate,
      endDate,
      durationMinutes,
    } = params

    // Combine manual blocked times with calendar busy times
    const allBlockedTimes = [...blockedTimes, ...calendarBusyTimes]

    const slots: AvailableSlotDto[] = []
    const slotInterval = 30 // Generate slots at 30-minute intervals

    // Iterate through each day in the range
    const currentDay = new Date(startDate)
    currentDay.setUTCHours(0, 0, 0, 0)

    while (currentDay < endDate) {
      const dayOfWeek = currentDay.getUTCDay()
      const dateKey = currentDay.toISOString().split("T")[0]

      // Get week key (start of week as YYYY-MM-DD)
      const weekStart = new Date(currentDay)
      weekStart.setUTCDate(weekStart.getUTCDate() - weekStart.getUTCDay())
      const weekKey = weekStart.toISOString().split("T")[0]

      // Check capacity limits using pre-fetched counts
      const userDailyCounts = interviewCounts.dailyCounts.get(memberInfo.userId)
      const dayCount = userDailyCounts?.get(dateKey) || 0
      if (dayCount >= memberInfo.maxInterviewsPerDay) {
        currentDay.setUTCDate(currentDay.getUTCDate() + 1)
        continue
      }

      // Check weekly limits using pre-fetched counts
      const userWeeklyCounts = interviewCounts.weeklyCounts.get(memberInfo.userId)
      const weekCount = userWeeklyCounts?.get(weekKey) || 0
      if (weekCount >= memberInfo.maxInterviewsPerWeek) {
        // Skip to next week
        const daysUntilNextWeek = 7 - currentDay.getUTCDay()
        currentDay.setUTCDate(currentDay.getUTCDate() + daysUntilNextWeek)
        continue
      }

      // Find availability windows for this day and generate slots
      const dayWindows = availabilityWindows.filter((w) => w.dayOfWeek === dayOfWeek)

      for (const window of dayWindows) {
        const windowSlots = this.generateSlotsForWindow({
          window,
          currentDay: new Date(currentDay),
          startDate,
          endDate,
          durationMinutes,
          slotInterval,
          memberId,
          memberInfo,
          allBlockedTimes,
          scheduledInterviews,
        })
        slots.push(...windowSlots)
      }

      currentDay.setUTCDate(currentDay.getUTCDate() + 1)
    }

    return slots
  }

  /**
   * Fetch busy times from Google Calendar for a user
   * Returns empty array if user has no calendar connected or if fetch fails (graceful degradation)
   */
  private async getGoogleCalendarBusyTimes(
    userId: string,
    startDate: Date,
    endDate: Date,
    timezone: string
  ): Promise<TimeSlot[]> {
    try {
      const result = await this.googleCalendarService.getBusyTimes({
        userId,
        timeMin: startDate,
        timeMax: endDate,
        timezone,
      })

      if (!result.success) {
        if (result.requiresReauth) {
          this.logger.debug(`User ${userId} needs to re-authenticate for calendar access`)
        } else if (result.error) {
          this.logger.warn(`Failed to get calendar busy times for user ${userId}: ${result.error}`)
        }
        return []
      }

      return result.busyTimes.map((bt) => ({
        startTime: bt.start,
        endTime: bt.end,
      }))
    } catch (error) {
      this.logger.error(`Error fetching Google Calendar busy times for user ${userId}:`, error)
      return []
    }
  }

  private async getScheduledInterviewsInRange(
    memberIds: string[],
    startDate: Date,
    endDate: Date
  ): Promise<{ startTime: Date; endTime: Date; participantUserIds: string[] }[]> {
    const interviews = await this.availabilityRepository.getScheduledInterviewsInRange(
      memberIds,
      startDate,
      endDate
    )

    return this.convertInterviewsToTimeSlots(interviews)
  }

  /**
   * Convert raw interview data to time slot format needed for conflict detection
   * @param bufferMinutes Optional buffer time to add after each interview
   */
  private convertInterviewsToTimeSlots(
    interviews: { scheduledAt: Date; duration: number; participantIds: string[] }[],
    bufferMinutes: number = 0
  ): { startTime: Date; endTime: Date; participantUserIds: string[] }[] {
    return interviews.map((i) => ({
      startTime: i.scheduledAt,
      // Add buffer time to the end of the interview for conflict detection
      endTime: new Date(i.scheduledAt.getTime() + (i.duration + bufferMinutes) * 60 * 1000),
      participantUserIds: i.participantIds,
    }))
  }

  private addDays(date: Date, days: number): Date {
    const result = new Date(date)
    result.setDate(result.getDate() + days)
    return result
  }

  /**
   * Generate default availability windows (9 AM - 5 PM, Monday-Friday)
   * Used when an interviewer has no manual availability configured
   */
  private getDefaultAvailabilityWindows(
    memberId: string,
    timezone: string
  ): InterviewerAvailabilityDto[] {
    const defaultWindows: InterviewerAvailabilityDto[] = []

    // Monday (1) through Friday (5)
    for (let day = 1; day <= 5; day++) {
      defaultWindows.push({
        id: `default-${memberId}-${day}`,
        memberId,
        dayOfWeek: day,
        startTime: "09:00",
        endTime: "17:00",
        timezone,
        isRecurring: true,
        effectiveFrom: null,
        effectiveTo: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    }

    return defaultWindows
  }
}
