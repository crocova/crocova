import { Inject, Injectable, NotFoundException } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { InterviewerPoolsService } from "../../interviewer-pools/services/interviewer-pools.service"
import {
  InterviewerAvailabilityDto,
  InterviewerBlockedTimeDto,
  MemberAvailabilityDto,
} from "../dto/availability.dto"
import { CreateAvailabilityDto } from "../dto/create-availability.dto"
import { CreateBlockedTimeDto } from "../dto/create-blocked-time.dto"
import { AvailabilityRepository } from "../repositories/availability.repository"

@Injectable()
export class AvailabilityService {
  constructor(
    @Inject(getLoggerToken(AvailabilityService.name))
    private readonly logger: CrocovaLogger,
    private readonly availabilityRepository: AvailabilityRepository,
    private readonly poolsService: InterviewerPoolsService
  ) {}

  async getMemberAvailability(
    organizationId: string,
    poolId: string,
    memberId: string
  ): Promise<MemberAvailabilityDto> {
    // Verify pool belongs to organization
    const pool = await this.poolsService.findById(poolId)
    if (!pool || pool.organizationId !== organizationId) {
      throw new NotFoundException("Interviewer pool not found")
    }

    // Verify member belongs to pool
    const member = pool.members.find((m) => m.id === memberId)
    if (!member) {
      throw new NotFoundException("Pool member not found")
    }

    const [availabilities, blockedTimes] = await Promise.all([
      this.availabilityRepository.findAvailabilitiesByMember(memberId),
      this.availabilityRepository.findBlockedTimesByMember(memberId),
    ])

    return {
      memberId,
      availabilities,
      blockedTimes,
    }
  }

  async setMemberAvailability(
    organizationId: string,
    poolId: string,
    memberId: string,
    data: CreateAvailabilityDto
  ): Promise<InterviewerAvailabilityDto[]> {
    // Verify pool belongs to organization
    const pool = await this.poolsService.findById(poolId)
    if (!pool || pool.organizationId !== organizationId) {
      throw new NotFoundException("Interviewer pool not found")
    }

    // Verify member belongs to pool
    const member = pool.members.find((m) => m.id === memberId)
    if (!member) {
      throw new NotFoundException("Pool member not found")
    }

    // Delete existing availabilities and create new ones
    await this.availabilityRepository.deleteAllAvailabilitiesForMember(memberId)

    const availabilities = await this.availabilityRepository.createManyAvailabilities(
      memberId,
      data.windows,
      data.timezone,
      data.isRecurring ?? true,
      data.effectiveFrom ? new Date(data.effectiveFrom) : undefined,
      data.effectiveTo ? new Date(data.effectiveTo) : undefined
    )

    this.logger.log("Member availability updated", {
      memberId,
      poolId,
      windowCount: data.windows.length,
    })

    return availabilities
  }

  async addBlockedTime(
    organizationId: string,
    poolId: string,
    memberId: string,
    data: CreateBlockedTimeDto
  ): Promise<InterviewerBlockedTimeDto> {
    // Verify pool belongs to organization
    const pool = await this.poolsService.findById(poolId)
    if (!pool || pool.organizationId !== organizationId) {
      throw new NotFoundException("Interviewer pool not found")
    }

    // Verify member belongs to pool
    const member = pool.members.find((m) => m.id === memberId)
    if (!member) {
      throw new NotFoundException("Pool member not found")
    }

    const blockedTime = await this.availabilityRepository.createBlockedTime({
      memberId,
      startTime: new Date(data.startTime),
      endTime: new Date(data.endTime),
      reason: data.reason,
    })

    this.logger.log("Blocked time created", {
      blockedTimeId: blockedTime.id,
      memberId,
      poolId,
    })

    return blockedTime
  }

  async removeBlockedTime(
    organizationId: string,
    poolId: string,
    memberId: string,
    blockedTimeId: string
  ): Promise<{ success: boolean }> {
    // Verify pool belongs to organization
    const pool = await this.poolsService.findById(poolId)
    if (!pool || pool.organizationId !== organizationId) {
      throw new NotFoundException("Interviewer pool not found")
    }

    // Verify member belongs to pool
    const member = pool.members.find((m) => m.id === memberId)
    if (!member) {
      throw new NotFoundException("Pool member not found")
    }

    // Verify blocked time belongs to member
    const blockedTime = await this.availabilityRepository.findBlockedTimeById(blockedTimeId)
    if (!blockedTime || blockedTime.memberId !== memberId) {
      throw new NotFoundException("Blocked time not found")
    }

    await this.availabilityRepository.deleteBlockedTime(blockedTimeId)

    this.logger.log("Blocked time removed", {
      blockedTimeId,
      memberId,
      poolId,
    })

    return { success: true }
  }

  async getBlockedTimes(
    organizationId: string,
    poolId: string,
    memberId: string
  ): Promise<InterviewerBlockedTimeDto[]> {
    // Verify pool belongs to organization
    const pool = await this.poolsService.findById(poolId)
    if (!pool || pool.organizationId !== organizationId) {
      throw new NotFoundException("Interviewer pool not found")
    }

    // Verify member belongs to pool
    const member = pool.members.find((m) => m.id === memberId)
    if (!member) {
      throw new NotFoundException("Pool member not found")
    }

    return this.availabilityRepository.findBlockedTimesByMember(memberId)
  }
}
