import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { AuditService } from "../audit/audit.service"
import { TeamRole } from "@prisma/client"
import { randomBytes } from "crypto"

@Injectable()
export class TeamsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService
  ) {}

  async create(
    organizationId: string,
    createdByUserId: string,
    data: {
      name: string
      description?: string
    }
  ) {
    // Check if team name already exists in this org
    const existing = await this.prisma.teams.findUnique({
      where: {
        organization_id_name: {
          organization_id: organizationId,
          name: data.name,
        },
      },
    })

    if (existing) {
      throw new BadRequestException("A team with this name already exists")
    }

    const team = await this.prisma.teams.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organization_id: organizationId,
        name: data.name,
        description: data.description,
        created_by: createdByUserId,
        settings: {},
      },
    })

    // Add creator as team lead
    await this.prisma.team_members.create({
      data: {
        id: randomBytes(12).toString("hex"),
        team_id: team.id,
        user_id: createdByUserId,
        role: TeamRole.LEAD,
      },
    })

    await this.auditService.log({
      action: "TEAM_CREATED",
      userId: createdByUserId,
      metadata: {
        organizationId,
        teamId: team.id,
        name: team.name,
      },
    })

    return team
  }

  async findAll(organizationId: string) {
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

    return teams.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      organizationId: t.organization_id,
      createdBy: t.users,
      memberCount: t._count.team_members,
      settings: t.settings,
      createdAt: t.created_at,
    }))
  }

  async findById(teamId: string) {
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

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    return {
      id: team.id,
      name: team.name,
      description: team.description,
      organizationId: team.organization_id,
      createdBy: team.users,
      memberCount: team._count.team_members,
      settings: team.settings,
      createdAt: team.created_at,
      members: team.team_members.map((m) => ({
        userId: m.user_id,
        role: m.role,
        joinedAt: m.joined_at,
        user: m.users,
      })),
    }
  }

  async update(
    teamId: string,
    updatedByUserId: string,
    data: {
      name?: string
      description?: string
      settings?: Record<string, unknown>
    }
  ) {
    const team = await this.prisma.teams.findUnique({
      where: { id: teamId },
    })

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    // Check for name uniqueness if name is being changed
    if (data.name && data.name !== team.name) {
      const existing = await this.prisma.teams.findUnique({
        where: {
          organization_id_name: {
            organization_id: team.organization_id,
            name: data.name,
          },
        },
      })

      if (existing) {
        throw new BadRequestException("A team with this name already exists")
      }
    }

    const updated = await this.prisma.teams.update({
      where: { id: teamId },
      data: {
        name: data.name,
        description: data.description,
        settings: data.settings as object,
      },
    })

    await this.auditService.log({
      action: "TEAM_UPDATED",
      userId: updatedByUserId,
      metadata: {
        teamId,
        changes: Object.keys(data),
      },
    })

    return updated
  }

  async delete(teamId: string, deletedByUserId: string) {
    const team = await this.prisma.teams.findUnique({
      where: { id: teamId },
    })

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    // Soft delete team and members
    await this.prisma.teams.update({
      where: { id: teamId },
      data: { deleted_at: new Date() },
    })

    await this.prisma.team_members.updateMany({
      where: { team_id: teamId },
      data: { deleted_at: new Date() },
    })

    await this.auditService.log({
      action: "TEAM_DELETED",
      userId: deletedByUserId,
      metadata: {
        teamId,
        name: team.name,
        organizationId: team.organization_id,
      },
    })

    return { success: true }
  }

  async isTeamLead(teamId: string, userId: string): Promise<boolean> {
    const membership = await this.prisma.team_members.findUnique({
      where: {
        team_id_user_id: {
          team_id: teamId,
          user_id: userId,
        },
      },
    })

    return membership?.role === TeamRole.LEAD
  }

  async getTeamOrganizationId(teamId: string): Promise<string> {
    const team = await this.prisma.teams.findUnique({
      where: { id: teamId },
      select: { organization_id: true },
    })

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    return team.organization_id
  }
}
