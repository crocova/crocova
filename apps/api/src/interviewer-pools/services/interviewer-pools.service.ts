import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common"
import { InterviewStatus, PoolSelectionMode } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { AvailabilityRepository } from "../../availability/repositories/availability.repository"
import { ScheduledInterviewWithParticipantsDto } from "../../scheduling/dto/interview.dto"
import { SchedulingRepository } from "../../scheduling/repositories/scheduling.repository"
import { AddPoolMemberDto } from "../dto/add-members.dto"
import { CreateInterviewerPoolDto } from "../dto/create-pool.dto"
import {
  InterviewerPoolDto,
  InterviewerPoolMemberDto,
  InterviewerPoolMemberWithUserDto,
  InterviewerPoolWithDetailsDto,
  InterviewerPoolWithMembersDto,
} from "../dto/pool.dto"
import { UpdatePoolMemberDto } from "../dto/update-member.dto"
import { UpdateInterviewerPoolDto } from "../dto/update-pool.dto"
import { InterviewerPoolsRepository } from "../repositories/interviewer-pools.repository"

@Injectable()
export class InterviewerPoolsService {
  constructor(
    @Inject(getLoggerToken(InterviewerPoolsService.name))
    private readonly logger: CrocovaLogger,
    private readonly poolsRepository: InterviewerPoolsRepository,
    private readonly availabilityRepository: AvailabilityRepository,
    private readonly schedulingRepository: SchedulingRepository
  ) {}

  async create(
    organizationId: string,
    createdByUserId: string,
    data: CreateInterviewerPoolDto
  ): Promise<InterviewerPoolDto> {
    // Check if pool name already exists in this org
    const existing = await this.poolsRepository.findByName(organizationId, data.name)

    if (existing) {
      throw new BadRequestException("An interviewer pool with this name already exists")
    }

    const pool = await this.poolsRepository.create({
      organizationId,
      name: data.name,
      description: data.description,
      selectionMode: data.selectionMode,
      createdById: createdByUserId,
    })

    // Add initial members if provided
    if (data.memberIds && data.memberIds.length > 0) {
      for (const userId of data.memberIds) {
        try {
          await this.poolsRepository.addMember({
            poolId: pool.id,
            userId,
          })
        } catch (error) {
          this.logger.warn("Failed to add member to pool", {
            poolId: pool.id,
            userId,
            error: error instanceof Error ? error.message : "Unknown error",
          })
        }
      }
    }

    this.logger.log("Interviewer pool created", {
      poolId: pool.id,
      organizationId,
      name: pool.name,
    })

    return pool
  }

  async findAll(organizationId: string): Promise<InterviewerPoolWithDetailsDto[]> {
    const pools = await this.poolsRepository.findAll(organizationId)

    // Compute weekly stats for each pool
    const today = new Date()
    return Promise.all(
      pools.map(async (pool) => {
        const weeklyStats = await this.computePoolWeeklyStats(pool.id, today)
        return { ...pool, ...weeklyStats }
      })
    )
  }

  private async computePoolWeeklyStats(
    poolId: string,
    today: Date
  ): Promise<{ scheduledThisWeek: number; finishedThisWeek: number; openSlotsThisWeek: number }> {
    // Get pool with members to compute weekly stats
    const poolWithMembers = await this.poolsRepository.findById(poolId)
    if (!poolWithMembers || poolWithMembers.members.length === 0) {
      return { scheduledThisWeek: 0, finishedThisWeek: 0, openSlotsThisWeek: 0 }
    }

    // Compute stats for all members in parallel
    const memberStats = await Promise.all(
      poolWithMembers.members.map(async (member) => {
        const [scheduled, completed] = await Promise.all([
          this.availabilityRepository.getMemberInterviewCountForWeek(member.id, today),
          this.availabilityRepository.getMemberCompletedInterviewCountForWeek(member.id, today),
        ])
        return {
          scheduled,
          completed,
          maxPerWeek: member.maxInterviewsPerWeek,
        }
      })
    )

    const scheduledThisWeek = memberStats.reduce((sum, s) => sum + s.scheduled, 0)
    const finishedThisWeek = memberStats.reduce((sum, s) => sum + s.completed, 0)
    const totalCapacity = memberStats.reduce((sum, s) => sum + s.maxPerWeek, 0)
    const openSlotsThisWeek = Math.max(0, totalCapacity - scheduledThisWeek - finishedThisWeek)

    return { scheduledThisWeek, finishedThisWeek, openSlotsThisWeek }
  }

  async findById(poolId: string): Promise<InterviewerPoolWithMembersDto> {
    const pool = await this.poolsRepository.findById(poolId)

    if (!pool) {
      throw new NotFoundException("Interviewer pool not found")
    }

    // Calculate current week load for each member
    const today = new Date()
    const membersWithLoad = await Promise.all(
      pool.members.map(async (member) => {
        const currentWeekLoad = await this.availabilityRepository.getMemberInterviewCountForWeek(
          member.id,
          today
        )
        return { ...member, currentWeekLoad }
      })
    )

    // Compute scheduledThisWeek from enriched members
    const scheduledThisWeek = membersWithLoad.reduce((sum, m) => sum + m.currentWeekLoad, 0)

    return { ...pool, members: membersWithLoad, scheduledThisWeek }
  }

  async update(poolId: string, data: UpdateInterviewerPoolDto): Promise<InterviewerPoolDto> {
    const pool = await this.poolsRepository.findById(poolId)

    if (!pool) {
      throw new NotFoundException("Interviewer pool not found")
    }

    // Check for name conflict if name is being changed
    if (data.name && data.name !== pool.name) {
      const existing = await this.poolsRepository.findByName(pool.organizationId, data.name)
      if (existing) {
        throw new BadRequestException("An interviewer pool with this name already exists")
      }
    }

    const updated = await this.poolsRepository.update(poolId, data)

    this.logger.log("Interviewer pool updated", { poolId, updates: Object.keys(data) })

    return updated
  }

  async delete(poolId: string): Promise<{ success: boolean }> {
    const pool = await this.poolsRepository.findById(poolId)

    if (!pool) {
      throw new NotFoundException("Interviewer pool not found")
    }

    // Soft delete pool and members
    await this.poolsRepository.softDelete(poolId)
    await this.poolsRepository.softDeleteMembers(poolId)

    this.logger.log("Interviewer pool deleted", {
      poolId,
      organizationId: pool.organizationId,
      name: pool.name,
    })

    return { success: true }
  }

  // eslint-disable-next-line crocova/no-unused-service-methods -- Used by other services for auth checks
  async getPoolOrganizationId(poolId: string): Promise<string> {
    const organizationId = await this.poolsRepository.getOrganizationId(poolId)

    if (!organizationId) {
      throw new NotFoundException("Interviewer pool not found")
    }

    return organizationId
  }

  // Member management
  async addMember(poolId: string, data: AddPoolMemberDto): Promise<InterviewerPoolMemberDto> {
    const pool = await this.poolsRepository.findById(poolId)

    if (!pool) {
      throw new NotFoundException("Interviewer pool not found")
    }

    // Check if user is already a member
    const existingMember = await this.poolsRepository.findMember(poolId, data.userId)
    if (existingMember) {
      throw new BadRequestException("User is already a member of this pool")
    }

    const member = await this.poolsRepository.addMember({
      poolId,
      userId: data.userId,
      maxInterviewsPerDay: data.maxInterviewsPerDay,
      maxInterviewsPerWeek: data.maxInterviewsPerWeek,
    })

    this.logger.log("Member added to interviewer pool", { poolId, userId: data.userId })

    return member
  }

  async addMembers(
    poolId: string,
    members: AddPoolMemberDto[]
  ): Promise<{ added: number; skipped: number }> {
    const pool = await this.poolsRepository.findById(poolId)

    if (!pool) {
      throw new NotFoundException("Interviewer pool not found")
    }

    let added = 0
    let skipped = 0

    for (const memberData of members) {
      try {
        const existingMember = await this.poolsRepository.findMember(poolId, memberData.userId)
        if (existingMember) {
          skipped++
          continue
        }

        await this.poolsRepository.addMember({
          poolId,
          userId: memberData.userId,
          maxInterviewsPerDay: memberData.maxInterviewsPerDay,
          maxInterviewsPerWeek: memberData.maxInterviewsPerWeek,
        })
        added++
      } catch (error) {
        this.logger.warn("Failed to add member to pool", {
          poolId,
          userId: memberData.userId,
          error: error instanceof Error ? error.message : "Unknown error",
        })
        skipped++
      }
    }

    this.logger.log("Members added to interviewer pool", { poolId, added, skipped })

    return { added, skipped }
  }

  async updateMember(
    poolId: string,
    memberId: string,
    data: UpdatePoolMemberDto
  ): Promise<InterviewerPoolMemberDto> {
    const member = await this.poolsRepository.findMemberById(memberId)

    if (!member || member.poolId !== poolId) {
      throw new NotFoundException("Pool member not found")
    }

    const updated = await this.poolsRepository.updateMember(memberId, data)

    this.logger.log("Pool member updated", { poolId, memberId, updates: Object.keys(data) })

    return updated
  }

  async removeMember(poolId: string, userId: string): Promise<{ success: boolean }> {
    const member = await this.poolsRepository.findMember(poolId, userId)

    if (!member) {
      throw new NotFoundException("Pool member not found")
    }

    await this.poolsRepository.removeMember(poolId, userId)

    this.logger.log("Member removed from interviewer pool", { poolId, userId })

    return { success: true }
  }

  // Selection
  async selectNextInterviewer(poolId: string): Promise<InterviewerPoolMemberWithUserDto | null> {
    const pool = await this.poolsRepository.findById(poolId)

    if (!pool) {
      throw new NotFoundException("Interviewer pool not found")
    }

    if (pool.selectionMode === PoolSelectionMode.MANUAL) {
      throw new BadRequestException(
        "This pool is configured for manual selection. Please specify an interviewer."
      )
    }

    const availableCount = await this.poolsRepository.getAvailableMembersCount(poolId)
    if (availableCount === 0) {
      this.logger.warn("No available interviewers in pool", { poolId })
      return null
    }

    const selected = await this.poolsRepository.selectNextInterviewer(poolId, pool.selectionMode)

    if (selected) {
      // Increment assignment count
      await this.poolsRepository.incrementAssignmentCount(selected.id)

      this.logger.log("Interviewer selected from pool", {
        poolId,
        selectedUserId: selected.userId,
        selectionMode: pool.selectionMode,
      })
    }

    return selected
  }

  async selectSpecificInterviewer(
    poolId: string,
    userId: string
  ): Promise<InterviewerPoolMemberWithUserDto> {
    const pool = await this.poolsRepository.findById(poolId)

    if (!pool) {
      throw new NotFoundException("Interviewer pool not found")
    }

    const member = pool.members.find((m) => m.userId === userId)

    if (!member) {
      throw new NotFoundException("User is not a member of this pool")
    }

    if (!member.isAvailable) {
      throw new BadRequestException("This interviewer is currently not available")
    }

    // Increment assignment count
    await this.poolsRepository.incrementAssignmentCount(member.id)

    this.logger.log("Specific interviewer selected from pool", {
      poolId,
      selectedUserId: userId,
    })

    return member
  }

  // Get scheduled interviews for pool members
  async getPoolInterviews(
    organizationId: string,
    poolId: string,
    fromDate?: Date,
    toDate?: Date
  ): Promise<ScheduledInterviewWithParticipantsDto[]> {
    const pool = await this.poolsRepository.findById(poolId)

    if (!pool) {
      throw new NotFoundException("Interviewer pool not found")
    }

    // Get all member user IDs
    const memberUserIds = pool.members.map((m) => m.userId)

    if (memberUserIds.length === 0) {
      return []
    }

    // Fetch all scheduled/rescheduled interviews for the org in date range
    const allInterviews = await this.schedulingRepository.findAllByOrganization(organizationId, {
      status: InterviewStatus.SCHEDULED,
      fromDate,
      toDate,
    })

    // Also fetch rescheduled interviews
    const rescheduledInterviews = await this.schedulingRepository.findAllByOrganization(
      organizationId,
      {
        status: InterviewStatus.RESCHEDULED,
        fromDate,
        toDate,
      }
    )

    const interviews = [...allInterviews, ...rescheduledInterviews]

    // Filter to only interviews where at least one participant is a pool member
    const poolInterviews = interviews.filter((interview) =>
      interview.participants.some((p) => memberUserIds.includes(p.userId))
    )

    // Sort by scheduled date
    poolInterviews.sort((a, b) => {
      if (!a.scheduledAt || !b.scheduledAt) return 0
      return new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
    })

    return poolInterviews
  }
}
