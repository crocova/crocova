import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import { MemberStatus, OrganizationMember, OrganizationRole } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  OrganizationMemberDto,
  OrganizationMemberWithUserDto,
} from "../dtos/organization-member.dto"

type MemberWithUser = OrganizationMember & {
  user: { id: string; name: string | null; email: string; image: string | null; status?: string }
}

@Injectable()
export class OrganizationMembersRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(member: OrganizationMember): OrganizationMemberDto {
    return plainToInstance(OrganizationMemberDto, member, { excludeExtraneousValues: true })
  }

  private toWithUserDto(member: MemberWithUser): OrganizationMemberWithUserDto {
    return plainToInstance(
      OrganizationMemberWithUserDto,
      {
        ...member,
        user: plainToInstance(UserSummaryDto, member.user, { excludeExtraneousValues: true }),
      },
      { excludeExtraneousValues: true }
    )
  }

  async findAll(organizationId: string): Promise<OrganizationMemberWithUserDto[]> {
    const members = await this.prisma.organizationMember.findMany({
      where: {
        organizationId,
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

  async findOne(
    organizationId: string,
    userId: string
  ): Promise<OrganizationMemberWithUserDto | null> {
    const member = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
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
    })

    return member ? this.toWithUserDto(member) : null
  }

  async create(data: {
    organizationId: string
    userId: string
    role: OrganizationRole
    invitedBy?: string
  }): Promise<OrganizationMemberWithUserDto> {
    const member = await this.prisma.organizationMember.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organizationId: data.organizationId,
        userId: data.userId,
        role: data.role,
        status: MemberStatus.ACTIVE,
        permissions: {},
        invitedBy: data.invitedBy,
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

  async updateRole(
    memberId: string,
    role: OrganizationRole
  ): Promise<OrganizationMemberWithUserDto> {
    const member = await this.prisma.organizationMember.update({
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

  async demoteAllOwners(organizationId: string): Promise<void> {
    await this.prisma.organizationMember.updateMany({
      where: {
        organizationId,
        role: OrganizationRole.OWNER,
      },
      data: { role: OrganizationRole.ADMIN },
    })
  }

  async softDelete(memberId: string): Promise<void> {
    await this.prisma.organizationMember.update({
      where: { id: memberId },
      data: { deletedAt: new Date() },
    })
  }

  async findUserById(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
    })
  }

  async updateOrganizationOwner(organizationId: string, newOwnerId: string): Promise<void> {
    await this.prisma.organization.update({
      where: { id: organizationId },
      data: { ownerId: newOwnerId },
    })
  }

  async clearUserCurrentOrganization(userId: string, organizationId: string): Promise<void> {
    await this.prisma.user.updateMany({
      where: {
        id: userId,
        currentOrganizationId: organizationId,
      },
      data: { currentOrganizationId: null },
    })
  }

  async clearUserCurrentOrg(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { currentOrganizationId: null },
    })
  }
}
