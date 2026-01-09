import { Injectable } from "@nestjs/common"
import { InterviewerPool, InterviewerPoolMember, PoolSelectionMode } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  InterviewerPoolDto,
  InterviewerPoolMemberDto,
  InterviewerPoolMemberWithUserDto,
  InterviewerPoolWithDetailsDto,
  InterviewerPoolWithMembersDto,
} from "../dto/pool.dto"

type PoolWithRelations = InterviewerPool & {
  createdBy?: {
    id: string
    name: string | null
    email: string
    image: string | null
    timezone?: { code: string } | null
  }
  _count?: { members: number }
  // For findAll() - simple member data for computing availableMemberCount
  membersSimple?: { isAvailable: boolean }[]
  // For findById() - full member data
  members?: (InterviewerPoolMember & {
    user: {
      id: string
      name: string | null
      email: string
      image: string | null
      timezone?: { code: string } | null
    }
  })[]
}

@Injectable()
export class InterviewerPoolsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(pool: InterviewerPool): InterviewerPoolDto {
    return plainToInstance(InterviewerPoolDto, pool, { excludeExtraneousValues: true })
  }

  private toWithDetailsDto(pool: PoolWithRelations): InterviewerPoolWithDetailsDto {
    return plainToInstance(
      InterviewerPoolWithDetailsDto,
      {
        ...pool,
        memberCount: pool._count?.members,
        availableMemberCount: pool.membersSimple?.filter((m) => m.isAvailable).length ?? 0,
        creator: pool.createdBy
          ? plainToInstance(UserSummaryDto, pool.createdBy, { excludeExtraneousValues: true })
          : undefined,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithMembersDto(pool: PoolWithRelations): InterviewerPoolWithMembersDto {
    const members = pool.members || []

    return plainToInstance(
      InterviewerPoolWithMembersDto,
      {
        ...pool,
        memberCount: pool._count?.members,
        availableMemberCount: members.filter((m) => m.isAvailable).length,
        scheduledThisWeek: 0, // Will be computed by service after enriching members with currentWeekLoad
        creator: pool.createdBy
          ? plainToInstance(
              UserSummaryDto,
              { ...pool.createdBy, timezone: pool.createdBy.timezone?.code ?? null },
              { excludeExtraneousValues: true }
            )
          : undefined,
        members: members.map((m) =>
          plainToInstance(
            InterviewerPoolMemberWithUserDto,
            {
              ...m,
              user: plainToInstance(
                UserSummaryDto,
                { ...m.user, timezone: m.user.timezone?.code ?? null },
                { excludeExtraneousValues: true }
              ),
            },
            { excludeExtraneousValues: true }
          )
        ),
      },
      { excludeExtraneousValues: true }
    )
  }

  private toMemberDto(member: InterviewerPoolMember): InterviewerPoolMemberDto {
    return plainToInstance(InterviewerPoolMemberDto, member, { excludeExtraneousValues: true })
  }

  async findById(poolId: string): Promise<InterviewerPoolWithMembersDto | null> {
    const pool = await this.prisma.interviewerPool.findUnique({
      where: { id: poolId, deletedAt: null },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            timezone: { select: { code: true } },
          },
        },
        _count: {
          select: { members: { where: { deletedAt: null } } },
        },
        members: {
          where: { deletedAt: null },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true,
                timezone: { select: { code: true } },
              },
            },
          },
          orderBy: { joinedAt: "asc" },
        },
      },
    })

    return pool ? this.toWithMembersDto(pool) : null
  }

  async findByName(organizationId: string, name: string): Promise<InterviewerPoolDto | null> {
    const pool = await this.prisma.interviewerPool.findFirst({
      where: {
        organizationId,
        name,
        deletedAt: null,
      },
    })

    return pool ? this.toDto(pool) : null
  }

  async findAll(organizationId: string): Promise<InterviewerPoolWithDetailsDto[]> {
    const pools = await this.prisma.interviewerPool.findMany({
      where: {
        organizationId,
        deletedAt: null,
      },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, image: true },
        },
        members: {
          where: { deletedAt: null },
          select: { isAvailable: true },
        },
        _count: {
          select: { members: { where: { deletedAt: null } } },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    // Map members to membersSimple for the type (exclude members from spread to avoid type conflict)
    return pools.map((p) => {
      const { members, ...poolWithoutMembers } = p
      return this.toWithDetailsDto({ ...poolWithoutMembers, membersSimple: members })
    })
  }

  async create(data: {
    organizationId: string
    name: string
    description?: string
    selectionMode?: PoolSelectionMode
    createdById: string
  }): Promise<InterviewerPoolDto> {
    const pool = await this.prisma.interviewerPool.create({
      data: {
        organizationId: data.organizationId,
        name: data.name,
        description: data.description,
        selectionMode: data.selectionMode || PoolSelectionMode.LOAD_BALANCED,
        createdById: data.createdById,
      },
    })

    return this.toDto(pool)
  }

  async update(
    poolId: string,
    data: {
      name?: string
      description?: string
      selectionMode?: PoolSelectionMode
    }
  ): Promise<InterviewerPoolDto> {
    const pool = await this.prisma.interviewerPool.update({
      where: { id: poolId },
      data,
    })

    return this.toDto(pool)
  }

  async softDelete(poolId: string): Promise<void> {
    await this.prisma.interviewerPool.update({
      where: { id: poolId },
      data: { deletedAt: new Date() },
    })
  }

  async softDeleteMembers(poolId: string): Promise<void> {
    await this.prisma.interviewerPoolMember.updateMany({
      where: { poolId },
      data: { deletedAt: new Date() },
    })
  }

  async getOrganizationId(poolId: string): Promise<string | null> {
    const pool = await this.prisma.interviewerPool.findUnique({
      where: { id: poolId },
      select: { organizationId: true },
    })

    return pool?.organizationId || null
  }

  // Member operations
  async addMember(data: {
    poolId: string
    userId: string
    maxInterviewsPerDay?: number
    maxInterviewsPerWeek?: number
  }): Promise<InterviewerPoolMemberDto> {
    const member = await this.prisma.interviewerPoolMember.create({
      data: {
        poolId: data.poolId,
        userId: data.userId,
        maxInterviewsPerDay: data.maxInterviewsPerDay ?? 4,
        maxInterviewsPerWeek: data.maxInterviewsPerWeek ?? 15,
      },
    })

    return this.toMemberDto(member)
  }

  async findMember(poolId: string, userId: string): Promise<InterviewerPoolMemberDto | null> {
    const member = await this.prisma.interviewerPoolMember.findUnique({
      where: {
        poolId_userId: { poolId, userId },
        deletedAt: null,
      },
    })

    return member ? this.toMemberDto(member) : null
  }

  async findMemberById(memberId: string): Promise<InterviewerPoolMemberDto | null> {
    const member = await this.prisma.interviewerPoolMember.findUnique({
      where: { id: memberId, deletedAt: null },
    })

    return member ? this.toMemberDto(member) : null
  }

  async updateMember(
    memberId: string,
    data: {
      maxInterviewsPerDay?: number
      maxInterviewsPerWeek?: number
      isAvailable?: boolean
    }
  ): Promise<InterviewerPoolMemberDto> {
    const member = await this.prisma.interviewerPoolMember.update({
      where: { id: memberId },
      data,
    })

    return this.toMemberDto(member)
  }

  async removeMember(poolId: string, userId: string): Promise<void> {
    await this.prisma.interviewerPoolMember.update({
      where: { poolId_userId: { poolId, userId } },
      data: { deletedAt: new Date() },
    })
  }

  async incrementAssignmentCount(memberId: string): Promise<void> {
    await this.prisma.interviewerPoolMember.update({
      where: { id: memberId },
      data: {
        assignmentCount: { increment: 1 },
        lastAssignedAt: new Date(),
      },
    })
  }

  // Selection algorithms
  async selectNextInterviewer(
    poolId: string,
    mode: PoolSelectionMode
  ): Promise<InterviewerPoolMemberWithUserDto | null> {
    const baseWhere = {
      poolId,
      deletedAt: null,
      isAvailable: true,
    }

    let member:
      | (InterviewerPoolMember & {
          user: { id: string; name: string | null; email: string; image: string | null }
        })
      | null = null

    switch (mode) {
      case PoolSelectionMode.ROUND_ROBIN:
        // Select member with oldest lastAssignedAt (or never assigned)
        member = await this.prisma.interviewerPoolMember.findFirst({
          where: baseWhere,
          orderBy: [{ lastAssignedAt: { sort: "asc", nulls: "first" } }, { joinedAt: "asc" }],
          include: {
            user: { select: { id: true, name: true, email: true, image: true } },
          },
        })
        break

      case PoolSelectionMode.LOAD_BALANCED:
        // Select member with lowest assignment count
        member = await this.prisma.interviewerPoolMember.findFirst({
          where: baseWhere,
          orderBy: [{ assignmentCount: "asc" }, { joinedAt: "asc" }],
          include: {
            user: { select: { id: true, name: true, email: true, image: true } },
          },
        })
        break

      case PoolSelectionMode.RANDOM:
        // Get all available members and select randomly
        const members = await this.prisma.interviewerPoolMember.findMany({
          where: baseWhere,
          include: {
            user: { select: { id: true, name: true, email: true, image: true } },
          },
        })
        if (members.length > 0) {
          member = members[Math.floor(Math.random() * members.length)]
        }
        break

      case PoolSelectionMode.MANUAL:
        // No automatic selection for manual mode
        return null
    }

    if (!member) return null

    return plainToInstance(
      InterviewerPoolMemberWithUserDto,
      {
        ...member,
        user: plainToInstance(UserSummaryDto, member.user, { excludeExtraneousValues: true }),
      },
      { excludeExtraneousValues: true }
    )
  }

  async getAvailableMembersCount(poolId: string): Promise<number> {
    return this.prisma.interviewerPoolMember.count({
      where: {
        poolId,
        deletedAt: null,
        isAvailable: true,
      },
    })
  }
}
