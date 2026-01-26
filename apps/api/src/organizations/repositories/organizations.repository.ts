import { Injectable } from "@nestjs/common"
import { Organization, OrganizationMember, OrganizationStatus, Prisma } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  CustomRoleBasicDto,
  OrganizationDto,
  OrganizationWithDetailsDto,
  OrganizationWithUserRoleDto,
} from "../dtos/organization.dto"

type OrganizationWithRelations = Organization & {
  _count?: { members: number; teams: number }
  owner?: {
    id: string
    name: string | null
    email: string
    image: string | null
  } | null
  country?: { name: string } | null
}

type MembershipWithOrganization = OrganizationMember & {
  organization: Organization & { _count: { members: number }; country?: { name: string } | null }
  customRole?: { id: string; name: string; color: string | null } | null
}

@Injectable()
export class OrganizationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(org: Organization & { country?: { name: string } | null }): OrganizationDto {
    return plainToInstance(
      OrganizationDto,
      {
        ...org,
        countryName: org.country?.name ?? null,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithDetailsDto(org: OrganizationWithRelations): OrganizationWithDetailsDto {
    return plainToInstance(
      OrganizationWithDetailsDto,
      {
        ...org,
        memberCount: org._count?.members,
        teamCount: org._count?.teams,
        countryName: org.country?.name ?? null,
        owner: org.owner
          ? plainToInstance(UserSummaryDto, org.owner, {
              excludeExtraneousValues: true,
            })
          : undefined,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithUserRoleDto(membership: MembershipWithOrganization): OrganizationWithUserRoleDto {
    const org = membership.organization
    return plainToInstance(
      OrganizationWithUserRoleDto,
      {
        ...org,
        memberCount: org._count?.members,
        countryName: org.country?.name ?? null,
        isOwner: org.ownerId === membership.userId,
        customRole: membership.customRole
          ? plainToInstance(CustomRoleBasicDto, membership.customRole, {
              excludeExtraneousValues: true,
            })
          : null,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(id: string): Promise<OrganizationWithDetailsDto | null> {
    const org = await this.prisma.organization.findUnique({
      where: { id, deletedAt: null },
      include: {
        _count: {
          select: {
            members: true,
            teams: true,
          },
        },
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        country: {
          select: { name: true },
        },
      },
    })

    return org ? this.toWithDetailsDto(org) : null
  }

  async update(
    id: string,
    data: {
      name?: string
      description?: string | null
      website?: string | null
      billingEmail?: string | null
      settings?: object
      countryId?: string | null
      defaultLocale?: string
      logo?: string | null
    }
  ): Promise<OrganizationDto> {
    const { countryId, ...rest } = data

    const updateData: Prisma.OrganizationUpdateInput = {
      ...rest,
      settings: rest.settings as Prisma.InputJsonValue,
    }

    // Handle country relation
    if (countryId !== undefined) {
      updateData.country = { connect: { id: countryId } }
    }

    const org = await this.prisma.organization.update({
      where: { id },
      data: updateData,
      include: {
        country: { select: { name: true } },
      },
    })

    return this.toDto(org)
  }

  async softDelete(id: string): Promise<{ success: boolean }> {
    return this.prisma.$transaction(async (tx) => {
      // Soft delete the organization
      await tx.organization.update({
        where: { id },
        data: { deletedAt: new Date(), status: OrganizationStatus.ARCHIVED },
      })

      // Clear currentOrganizationId for users in this org
      await tx.user.updateMany({
        where: { currentOrganizationId: id },
        data: { currentOrganizationId: null },
      })

      return { success: true }
    })
  }

  async findMembershipsByUserId(userId: string): Promise<OrganizationWithUserRoleDto[]> {
    const memberships = await this.prisma.organizationMember.findMany({
      where: {
        userId,
        deletedAt: null,
        status: "ACTIVE",
        organization: {
          deletedAt: null,
        },
      },
      include: {
        organization: {
          include: {
            _count: {
              select: { members: true },
            },
            country: {
              select: { name: true },
            },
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

    return memberships.map((m) => this.toWithUserRoleDto(m))
  }

  async findMembership(organizationId: string, userId: string) {
    return this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
    })
  }

  async updateUserCurrentOrganization(
    userId: string,
    organizationId: string | null
  ): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { currentOrganizationId: organizationId },
    })
  }
}
