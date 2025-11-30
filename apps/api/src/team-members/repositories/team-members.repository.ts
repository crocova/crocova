import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import { team_members, TeamRole } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { TeamMemberDto, TeamMemberWithUserDto } from "../dtos/team-member.dto"

type MemberWithUser = team_members & {
  users: { id: string; name: string | null; email: string; image: string | null; status?: string }
}

@Injectable()
export class TeamMembersRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(member: team_members): TeamMemberDto {
    return plainToInstance(
      TeamMemberDto,
      {
        ...member,
        teamId: member.team_id,
        userId: member.user_id,
        joinedAt: member.joined_at,
        createdAt: member.created_at,
        updatedAt: member.updated_at,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithUserDto(member: MemberWithUser): TeamMemberWithUserDto {
    return plainToInstance(
      TeamMemberWithUserDto,
      {
        ...member,
        teamId: member.team_id,
        userId: member.user_id,
        joinedAt: member.joined_at,
        createdAt: member.created_at,
        updatedAt: member.updated_at,
        user: plainToInstance(UserSummaryDto, member.users, { excludeExtraneousValues: true }),
      },
      { excludeExtraneousValues: true }
    )
  }

  async findAll(teamId: string): Promise<TeamMemberWithUserDto[]> {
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

    return members.map((m) => this.toWithUserDto(m))
  }

  async findOne(teamId: string, userId: string) {
    return this.prisma.team_members.findUnique({
      where: {
        team_id_user_id: {
          team_id: teamId,
          user_id: userId,
        },
      },
    })
  }

  async findTeam(teamId: string) {
    return this.prisma.teams.findUnique({
      where: { id: teamId },
    })
  }

  async findOrgMembership(organizationId: string, userId: string) {
    return this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: organizationId,
          user_id: userId,
        },
      },
    })
  }

  async create(data: {
    teamId: string
    userId: string
    role: TeamRole
  }): Promise<TeamMemberWithUserDto> {
    const member = await this.prisma.team_members.create({
      data: {
        id: randomBytes(12).toString("hex"),
        team_id: data.teamId,
        user_id: data.userId,
        role: data.role,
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

    return this.toWithUserDto(member)
  }

  async restore(memberId: string, role: TeamRole): Promise<TeamMemberWithUserDto> {
    const member = await this.prisma.team_members.update({
      where: { id: memberId },
      data: {
        deleted_at: null,
        role,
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

    return this.toWithUserDto(member)
  }

  async updateRole(memberId: string, role: TeamRole): Promise<TeamMemberWithUserDto> {
    const member = await this.prisma.team_members.update({
      where: { id: memberId },
      data: { role },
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

    return this.toWithUserDto(member)
  }

  async demoteAllLeads(teamId: string): Promise<void> {
    await this.prisma.team_members.updateMany({
      where: {
        team_id: teamId,
        role: TeamRole.LEAD,
        deleted_at: null,
      },
      data: { role: TeamRole.MEMBER },
    })
  }

  async softDelete(memberId: string): Promise<void> {
    await this.prisma.team_members.update({
      where: { id: memberId },
      data: { deleted_at: new Date() },
    })
  }

  async countOtherMembers(teamId: string, excludeUserId: string): Promise<number> {
    return this.prisma.team_members.count({
      where: {
        team_id: teamId,
        deleted_at: null,
        user_id: { not: excludeUserId },
      },
    })
  }

  async findOldestMember(teamId: string, excludeUserId: string) {
    return this.prisma.team_members.findFirst({
      where: {
        team_id: teamId,
        deleted_at: null,
        user_id: { not: excludeUserId },
      },
      orderBy: { joined_at: "asc" },
    })
  }

  async promoteToLead(memberId: string): Promise<void> {
    await this.prisma.team_members.update({
      where: { id: memberId },
      data: { role: TeamRole.LEAD },
    })
  }
}
