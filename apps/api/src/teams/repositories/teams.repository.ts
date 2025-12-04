import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import { Prisma, Team, TeamMember, TeamRole } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  TeamDto,
  TeamMemberSummaryDto,
  TeamWithDetailsDto,
  TeamWithMembersDto,
} from "../dtos/team.dto"

type TeamWithRelations = Team & {
  creator?: { id: string; name: string | null; email: string; image: string | null }
  _count?: { members: number }
  members?: (TeamMember & {
    user: { id: string; name: string | null; email: string; image: string | null }
  })[]
}

@Injectable()
export class TeamsRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(team: Team): TeamDto {
    return plainToInstance(TeamDto, team, { excludeExtraneousValues: true })
  }

  private toWithDetailsDto(team: TeamWithRelations): TeamWithDetailsDto {
    return plainToInstance(
      TeamWithDetailsDto,
      {
        ...team,
        memberCount: team._count?.members,
        createdBy: team.creator
          ? plainToInstance(UserSummaryDto, team.creator, { excludeExtraneousValues: true })
          : undefined,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithMembersDto(team: TeamWithRelations): TeamWithMembersDto {
    return plainToInstance(
      TeamWithMembersDto,
      {
        ...team,
        memberCount: team._count?.members,
        createdBy: team.creator
          ? plainToInstance(UserSummaryDto, team.creator, { excludeExtraneousValues: true })
          : undefined,
        members: (team.members || []).map((m) =>
          plainToInstance(
            TeamMemberSummaryDto,
            {
              userId: m.userId,
              role: m.role,
              joinedAt: m.joinedAt,
              user: plainToInstance(UserSummaryDto, m.user, { excludeExtraneousValues: true }),
            },
            { excludeExtraneousValues: true }
          )
        ),
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(teamId: string): Promise<TeamWithMembersDto | null> {
    const team = await this.prisma.team.findUnique({
      where: { id: teamId, deletedAt: null },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        _count: {
          select: { members: true },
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
              },
            },
          },
        },
      },
    })

    return team ? this.toWithMembersDto(team) : null
  }

  async findByName(organizationId: string, name: string): Promise<TeamDto | null> {
    const team = await this.prisma.team.findUnique({
      where: {
        organizationId_name: {
          organizationId,
          name,
        },
      },
    })

    return team ? this.toDto(team) : null
  }

  async findAll(organizationId: string): Promise<TeamWithDetailsDto[]> {
    const teams = await this.prisma.team.findMany({
      where: {
        organizationId,
        deletedAt: null,
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        _count: {
          select: { members: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return teams.map((t) => this.toWithDetailsDto(t))
  }

  async create(data: {
    organizationId: string
    name: string
    description?: string
    createdBy: string
  }): Promise<TeamDto> {
    const team = await this.prisma.team.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organizationId: data.organizationId,
        name: data.name,
        description: data.description,
        createdBy: data.createdBy,
        settings: {},
      },
    })

    return this.toDto(team)
  }

  async createTeamLead(teamId: string, userId: string): Promise<void> {
    await this.prisma.teamMember.create({
      data: {
        id: randomBytes(12).toString("hex"),
        teamId,
        userId,
        role: TeamRole.LEAD,
      },
    })
  }

  async update(teamId: string, data: Prisma.TeamUpdateInput): Promise<TeamDto> {
    const team = await this.prisma.team.update({
      where: { id: teamId },
      data,
    })

    return this.toDto(team)
  }

  async softDelete(teamId: string): Promise<void> {
    await this.prisma.team.update({
      where: { id: teamId },
      data: { deletedAt: new Date() },
    })
  }

  async softDeleteMembers(teamId: string): Promise<void> {
    await this.prisma.teamMember.updateMany({
      where: { teamId },
      data: { deletedAt: new Date() },
    })
  }

  async findTeamMembership(teamId: string, userId: string) {
    return this.prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    })
  }

  async getOrganizationId(teamId: string): Promise<string | null> {
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      select: { organizationId: true },
    })

    return team?.organizationId || null
  }
}
