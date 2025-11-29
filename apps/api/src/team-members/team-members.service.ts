import { Injectable, BadRequestException, NotFoundException } from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { OrganizationEventsService } from "../organizations/organization-events.service"
import { TeamRole } from "@prisma/client"
import { randomBytes } from "crypto"

@Injectable()
export class TeamMembersService {
  constructor(
    private prisma: PrismaService,
    private organizationEventsService: OrganizationEventsService
  ) {}

  async findAll(teamId: string) {
    const members = await this.prisma.team_members.findMany({
      where: {
        team_id: teamId,
        deleted_at: null,
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            status: true,
          },
        },
      },
      orderBy: [{ role: "asc" }, { joined_at: "asc" }],
    })

    return members.map((m) => ({
      id: m.id,
      userId: m.user_id,
      teamId: m.team_id,
      role: m.role,
      joinedAt: m.joined_at,
      user: m.users,
    }))
  }

  async addMember(
    teamId: string,
    addedByUserId: string,
    data: {
      userId: string
      role?: TeamRole
    }
  ) {
    // Get team to verify organization
    const team = await this.prisma.teams.findUnique({
      where: { id: teamId },
    })

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    // Verify user is an org member
    const orgMembership = await this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: team.organization_id,
          user_id: data.userId,
        },
      },
    })

    if (!orgMembership || orgMembership.deleted_at) {
      throw new BadRequestException("User must be an organization member to join a team")
    }

    // Check if already a team member
    const existing = await this.prisma.team_members.findUnique({
      where: {
        team_id_user_id: {
          team_id: teamId,
          user_id: data.userId,
        },
      },
    })

    if (existing && !existing.deleted_at) {
      throw new BadRequestException("User is already a member of this team")
    }

    // If previously deleted, restore membership
    if (existing && existing.deleted_at) {
      const restored = await this.prisma.team_members.update({
        where: { id: existing.id },
        data: {
          deleted_at: null,
          role: data.role || TeamRole.MEMBER,
          joined_at: new Date(),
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
        },
      })

      await this.organizationEventsService.logTeamMemberAdded(
        team.organization_id,
        addedByUserId,
        teamId,
        data.userId,
        data.role || TeamRole.MEMBER
      )

      return restored
    }

    const member = await this.prisma.team_members.create({
      data: {
        id: randomBytes(12).toString("hex"),
        team_id: teamId,
        user_id: data.userId,
        role: data.role || TeamRole.MEMBER,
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
      },
    })

    await this.organizationEventsService.logTeamMemberAdded(
      team.organization_id,
      addedByUserId,
      teamId,
      data.userId,
      data.role || TeamRole.MEMBER
    )

    return member
  }

  async updateRole(
    teamId: string,
    targetUserId: string,
    updatedByUserId: string,
    newRole: TeamRole
  ) {
    const team = await this.prisma.teams.findUnique({
      where: { id: teamId },
    })

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    const member = await this.prisma.team_members.findUnique({
      where: {
        team_id_user_id: {
          team_id: teamId,
          user_id: targetUserId,
        },
      },
    })

    if (!member || member.deleted_at) {
      throw new NotFoundException("Team member not found")
    }

    // If promoting to lead, ensure there's only one lead
    if (newRole === TeamRole.LEAD) {
      await this.prisma.team_members.updateMany({
        where: {
          team_id: teamId,
          role: TeamRole.LEAD,
          deleted_at: null,
        },
        data: { role: TeamRole.MEMBER },
      })
    }

    const oldRole = member.role

    const updated = await this.prisma.team_members.update({
      where: { id: member.id },
      data: { role: newRole },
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
    })

    await this.organizationEventsService.logTeamMemberRoleChanged(
      team.organization_id,
      updatedByUserId,
      teamId,
      targetUserId,
      oldRole,
      newRole
    )

    return updated
  }

  async removeMember(teamId: string, targetUserId: string, removedByUserId: string) {
    const team = await this.prisma.teams.findUnique({
      where: { id: teamId },
    })

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    const member = await this.prisma.team_members.findUnique({
      where: {
        team_id_user_id: {
          team_id: teamId,
          user_id: targetUserId,
        },
      },
    })

    if (!member || member.deleted_at) {
      throw new NotFoundException("Team member not found")
    }

    // If removing the lead, there should be another lead or the team is empty
    if (member.role === TeamRole.LEAD) {
      const otherMembers = await this.prisma.team_members.count({
        where: {
          team_id: teamId,
          deleted_at: null,
          user_id: { not: targetUserId },
        },
      })

      if (otherMembers > 0) {
        // Promote the oldest member to lead
        const oldestMember = await this.prisma.team_members.findFirst({
          where: {
            team_id: teamId,
            deleted_at: null,
            user_id: { not: targetUserId },
          },
          orderBy: { joined_at: "asc" },
        })

        if (oldestMember) {
          await this.prisma.team_members.update({
            where: { id: oldestMember.id },
            data: { role: TeamRole.LEAD },
          })
        }
      }
    }

    // Soft delete
    await this.prisma.team_members.update({
      where: { id: member.id },
      data: { deleted_at: new Date() },
    })

    await this.organizationEventsService.logTeamMemberRemoved(
      team.organization_id,
      removedByUserId,
      teamId,
      targetUserId,
      { role: member.role }
    )

    return { success: true }
  }

  async isTeamMember(teamId: string, userId: string): Promise<boolean> {
    const member = await this.prisma.team_members.findUnique({
      where: {
        team_id_user_id: {
          team_id: teamId,
          user_id: userId,
        },
      },
    })

    return !!member && !member.deleted_at
  }

  async isTeamLead(teamId: string, userId: string): Promise<boolean> {
    const member = await this.prisma.team_members.findUnique({
      where: {
        team_id_user_id: {
          team_id: teamId,
          user_id: userId,
        },
      },
    })

    return member?.role === TeamRole.LEAD && !member.deleted_at
  }
}
