import { Injectable } from "@nestjs/common"
import { OrganizationMember, OrganizationRole } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  CustomRoleSummaryDto,
  OrganizationMemberDto,
  OrganizationMemberWithUserDto,
} from "../dtos/organization-member.dto"

type MemberWithUser = OrganizationMember & {
  user: { id: string; name: string | null; email: string; image: string | null; status?: string }
  customRole?: { id: string; name: string; color: string | null } | null
}

@Injectable()
export class OrganizationMembersRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(member: OrganizationMember): OrganizationMemberDto {
    return plainToInstance(OrganizationMemberDto, member, { excludeExtraneousValues: true })
  }

  private toWithUserDto(member: MemberWithUser): OrganizationMemberWithUserDto {
    return plainToInstance(
      OrganizationMemberWithUserDto,
      {
        ...member,
        user: plainToInstance(UserSummaryDto, member.user, { excludeExtraneousValues: true }),
        customRole: member.customRole
          ? plainToInstance(CustomRoleSummaryDto, member.customRole, {
              excludeExtraneousValues: true,
            })
          : null,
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
        customRole: {
          select: {
            id: true,
            name: true,
            color: true,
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
        customRole: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
      },
    })

    return member ? this.toWithUserDto(member) : null
  }

  async updateCustomRole(
    memberId: string,
    customRoleId: string
  ): Promise<OrganizationMemberWithUserDto> {
    const member = await this.prisma.organizationMember.update({
      where: { id: memberId },
      data: { customRoleId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        customRole: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
      },
    })

    return this.toWithUserDto(member)
  }

  async softDelete(memberId: string): Promise<void> {
    await this.prisma.organizationMember.update({
      where: { id: memberId },
      data: { deletedAt: new Date() },
    })
  }

  async transferOwnership(organizationId: string, newOwnerId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // Demote all current owners to ADMIN
      await tx.organizationMember.updateMany({
        where: {
          organizationId,
          role: OrganizationRole.OWNER,
        },
        data: { role: OrganizationRole.ADMIN },
      })

      // Promote the new owner
      await tx.organizationMember.update({
        where: {
          organizationId_userId: {
            organizationId,
            userId: newOwnerId,
          },
        },
        data: { role: OrganizationRole.OWNER },
      })

      // Update the organization's owner reference
      await tx.organization.update({
        where: { id: organizationId },
        data: { ownerId: newOwnerId },
      })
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

  async findCustomRoleById(
    roleId: string,
    organizationId: string
  ): Promise<{ id: string; name: string; color: string | null } | null> {
    return this.prisma.customRole.findFirst({
      where: {
        id: roleId,
        organizationId,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        color: true,
      },
    })
  }
}
