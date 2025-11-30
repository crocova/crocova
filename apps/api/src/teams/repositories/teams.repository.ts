import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import { Prisma, team_members, TeamRole, teams } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  TeamDto,
  TeamMemberSummaryDto,
  TeamWithDetailsDto,
  TeamWithMembersDto,
} from "../dtos/team.dto"

type TeamWithRelations = teams & {
  users?: { id: string; name: string | null; email: string; image: string | null }
  _count?: { team_members: number }
  team_members?: (team_members & {
    users: { id: string; name: string | null; email: string; image: string | null }
  })[]
}

@Injectable()
export class TeamsRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(team: teams): TeamDto {
    return plainToInstance(
      TeamDto,
      {
        ...team,
        organizationId: team.organization_id,
        createdById: team.created_by,
        createdAt: team.created_at,
        updatedAt: team.updated_at,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithDetailsDto(team: TeamWithRelations): TeamWithDetailsDto {
    return plainToInstance(
      TeamWithDetailsDto,
      {
        ...team,
        organizationId: team.organization_id,
        createdById: team.created_by,
        createdAt: team.created_at,
        updatedAt: team.updated_at,
        memberCount: team._count?.team_members,
        createdBy: team.users
          ? plainToInstance(UserSummaryDto, team.users, { excludeExtraneousValues: true })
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
        organizationId: team.organization_id,
        createdById: team.created_by,
        createdAt: team.created_at,
        updatedAt: team.updated_at,
        memberCount: team._count?.team_members,
        createdBy: team.users
          ? plainToInstance(UserSummaryDto, team.users, { excludeExtraneousValues: true })
          : undefined,
        members: (team.team_members || []).map((m) =>
          plainToInstance(
            TeamMemberSummaryDto,
            {
              userId: m.user_id,
              role: m.role,
              joinedAt: m.joined_at,
              user: plainToInstance(UserSummaryDto, m.users, { excludeExtraneousValues: true }),
            },
            { excludeExtraneousValues: true }
          )
        ),
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(teamId: string): Promise<TeamWithMembersDto | null> {
    const team = await this.prisma.teams.findUnique({
      where: { id: teamId, deleted_at: null },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        _count: {
          select: { team_members: true },
        },
        team_members: {
          where: { deleted_at: null },
          include: {
            users: {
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
    const team = await this.prisma.teams.findUnique({
      where: {
        organization_id_name: {
          organization_id: organizationId,
          name,
        },
      },
    })

    return team ? this.toDto(team) : null
  }

  async findAll(organizationId: string): Promise<TeamWithDetailsDto[]> {
    const teams = await this.prisma.teams.findMany({
      where: {
        organization_id: organizationId,
        deleted_at: null,
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        _count: {
          select: { team_members: true },
        },
      },
      orderBy: { created_at: "desc" },
    })

    return teams.map((t) => this.toWithDetailsDto(t))
  }

  async create(data: {
    organizationId: string
    name: string
    description?: string
    createdBy: string
  }): Promise<TeamDto> {
    const team = await this.prisma.teams.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organization_id: data.organizationId,
        name: data.name,
        description: data.description,
        created_by: data.createdBy,
        settings: {},
      },
    })

    return this.toDto(team)
  }

  async createTeamLead(teamId: string, userId: string): Promise<void> {
    await this.prisma.team_members.create({
      data: {
        id: randomBytes(12).toString("hex"),
        team_id: teamId,
        user_id: userId,
        role: TeamRole.LEAD,
      },
    })
  }

  async update(teamId: string, data: Prisma.teamsUpdateInput): Promise<TeamDto> {
    const team = await this.prisma.teams.update({
      where: { id: teamId },
      data,
    })

    return this.toDto(team)
  }

  async softDelete(teamId: string): Promise<void> {
    await this.prisma.teams.update({
      where: { id: teamId },
      data: { deleted_at: new Date() },
    })
  }

  async softDeleteMembers(teamId: string): Promise<void> {
    await this.prisma.team_members.updateMany({
      where: { team_id: teamId },
      data: { deleted_at: new Date() },
    })
  }

  async findTeamMembership(teamId: string, userId: string) {
    return this.prisma.team_members.findUnique({
      where: {
        team_id_user_id: {
          team_id: teamId,
          user_id: userId,
        },
      },
    })
  }

  async getOrganizationId(teamId: string): Promise<string | null> {
    const team = await this.prisma.teams.findUnique({
      where: { id: teamId },
      select: { organization_id: true },
    })

    return team?.organization_id || null
  }
}
