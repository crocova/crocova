import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import { TeamMember, TeamRole } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { TeamMemberDto, TeamMemberWithUserDto } from "../dtos/team-member.dto"

type MemberWithUser = TeamMember & {
  user: { id: string; name: string | null; email: string; image: string | null; status?: string }
}

@Injectable()
export class TeamMembersRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(member: TeamMember): TeamMemberDto {
    return plainToInstance(TeamMemberDto, member, { excludeExtraneousValues: true })
  }

  private toWithUserDto(member: MemberWithUser): TeamMemberWithUserDto {
    return plainToInstance(
      TeamMemberWithUserDto,
      {
        ...member,
        user: plainToInstance(UserSummaryDto, member.user, { excludeExtraneousValues: true }),
      },
      { excludeExtraneousValues: true }
    )
  }

  async findAll(teamId: string): Promise<TeamMemberWithUserDto[]> {
    const members = await this.prisma.teamMember.findMany({
      where: {
        teamId,
        deletedAt: null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            status: true,
          },
        },
      },
      orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
    })

    return members.map((m) => this.toWithUserDto(m))
  }

  async findOne(teamId: string, userId: string) {
    return this.prisma.teamMember.findUnique({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    })
  }

  async findTeam(teamId: string) {
    return this.prisma.team.findUnique({
      where: { id: teamId },
    })
  }

  async findOrgMembership(organizationId: string, userId: string) {
    return this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
    })
  }

  async create(data: {
    teamId: string
    userId: string
    role: TeamRole
  }): Promise<TeamMemberWithUserDto> {
    const member = await this.prisma.teamMember.create({
      data: {
        id: randomBytes(12).toString("hex"),
        teamId: data.teamId,
        userId: data.userId,
        role: data.role,
      },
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
    })

    return this.toWithUserDto(member)
  }

  async restore(memberId: string, role: TeamRole): Promise<TeamMemberWithUserDto> {
    const member = await this.prisma.teamMember.update({
      where: { id: memberId },
      data: {
        deletedAt: null,
        role,
        joinedAt: new Date(),
      },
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
    })

    return this.toWithUserDto(member)
  }

  async updateRole(memberId: string, role: TeamRole): Promise<TeamMemberWithUserDto> {
    const member = await this.prisma.teamMember.update({
      where: { id: memberId },
      data: { role },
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
    })

    return this.toWithUserDto(member)
  }

  async demoteAllLeads(teamId: string): Promise<void> {
    await this.prisma.teamMember.updateMany({
      where: {
        teamId,
        role: TeamRole.LEAD,
        deletedAt: null,
      },
      data: { role: TeamRole.MEMBER },
    })
  }

  async softDelete(memberId: string): Promise<void> {
    await this.prisma.teamMember.update({
      where: { id: memberId },
      data: { deletedAt: new Date() },
    })
  }

  async countOtherMembers(teamId: string, excludeUserId: string): Promise<number> {
    return this.prisma.teamMember.count({
      where: {
        teamId,
        deletedAt: null,
        userId: { not: excludeUserId },
      },
    })
  }

  async findOldestMember(teamId: string, excludeUserId: string) {
    return this.prisma.teamMember.findFirst({
      where: {
        teamId,
        deletedAt: null,
        userId: { not: excludeUserId },
      },
      orderBy: { joinedAt: "asc" },
    })
  }

  async promoteToLead(memberId: string): Promise<void> {
    await this.prisma.teamMember.update({
      where: { id: memberId },
      data: { role: TeamRole.LEAD },
    })
  }
}
