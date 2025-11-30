import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import { MemberStatus, organization_members, OrganizationRole } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  OrganizationMemberDto,
  OrganizationMemberWithUserDto,
} from "../dtos/organization-member.dto"

type MemberWithUser = organization_members & {
  users: { id: string; name: string | null; email: string; image: string | null; status?: string }
}

@Injectable()
export class OrganizationMembersRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(member: organization_members): OrganizationMemberDto {
    return plainToInstance(
      OrganizationMemberDto,
      {
        ...member,
        organizationId: member.organization_id,
        userId: member.user_id,
        invitedBy: member.invited_by,
        joinedAt: member.joined_at,
        createdAt: member.created_at,
        updatedAt: member.updated_at,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithUserDto(member: MemberWithUser): OrganizationMemberWithUserDto {
    return plainToInstance(
      OrganizationMemberWithUserDto,
      {
        ...member,
        organizationId: member.organization_id,
        userId: member.user_id,
        invitedBy: member.invited_by,
        joinedAt: member.joined_at,
        createdAt: member.created_at,
        updatedAt: member.updated_at,
        user: plainToInstance(UserSummaryDto, member.users, { excludeExtraneousValues: true }),
      },
      { excludeExtraneousValues: true }
    )
  }

  async findAll(organizationId: string): Promise<OrganizationMemberWithUserDto[]> {
    const members = await this.prisma.organization_members.findMany({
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
            status: true,
          },
        },
      },
      orderBy: [{ role: "asc" }, { joined_at: "asc" }],
    })

    return members.map((m) => this.toWithUserDto(m))
  }

  async findOne(
    organizationId: string,
    userId: string
  ): Promise<OrganizationMemberWithUserDto | null> {
    const member = await this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: organizationId,
          user_id: userId,
        },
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
    })

    return member ? this.toWithUserDto(member) : null
  }

  async create(data: {
    organizationId: string
    userId: string
    role: OrganizationRole
    invitedBy?: string
  }): Promise<OrganizationMemberWithUserDto> {
    const member = await this.prisma.organization_members.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organization_id: data.organizationId,
        user_id: data.userId,
        role: data.role,
        status: MemberStatus.ACTIVE,
        permissions: {},
        invited_by: data.invitedBy,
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

  async updateRole(
    memberId: string,
    role: OrganizationRole
  ): Promise<OrganizationMemberWithUserDto> {
    const member = await this.prisma.organization_members.update({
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

  async demoteAllOwners(organizationId: string): Promise<void> {
    await this.prisma.organization_members.updateMany({
      where: {
        organization_id: organizationId,
        role: OrganizationRole.OWNER,
      },
      data: { role: OrganizationRole.ADMIN },
    })
  }

  async softDelete(memberId: string): Promise<void> {
    await this.prisma.organization_members.update({
      where: { id: memberId },
      data: { deleted_at: new Date() },
    })
  }

  async findUserById(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
    })
  }

  async updateOrganizationOwner(organizationId: string, newOwnerId: string): Promise<void> {
    await this.prisma.organizations.update({
      where: { id: organizationId },
      data: { owner_id: newOwnerId },
    })
  }

  async clearUserCurrentOrganization(userId: string, organizationId: string): Promise<void> {
    await this.prisma.user.updateMany({
      where: {
        id: userId,
        current_organization_id: organizationId,
      },
      data: { current_organization_id: null },
    })
  }

  async clearUserCurrentOrg(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { current_organization_id: null },
    })
  }
}
