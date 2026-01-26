import { Injectable } from "@nestjs/common"
import { Organization, OrganizationRole, OrganizationStatus, UserStatus } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos"
import { PrismaService } from "../../prisma/prisma.service"
import { TimezonesService } from "../../timezones/services/timezones.service"
import { AdminOrganizationDto } from "../dtos"

type OrgWithOwnerAndCount = Organization & {
  owner: {
    id: string
    name: string | null
    email: string
    image: string | null
  } | null
  _count: { members: number }
}

@Injectable()
export class AdminRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly timezonesService: TimezonesService
  ) {}

  private toAdminOrgDto(org: OrgWithOwnerAndCount): AdminOrganizationDto {
    return plainToInstance(
      AdminOrganizationDto,
      {
        id: org.id,
        name: org.name,
        slug: org.slug,
        description: org.description,
        status: org.status,
        plan: org.plan,
        memberCount: org._count.members,
        owner: org.owner
          ? plainToInstance(UserSummaryDto, org.owner, {
              excludeExtraneousValues: true,
            })
          : null,
        createdAt: org.createdAt,
      },
      { excludeExtraneousValues: true }
    )
  }

  async countOrganizations(): Promise<number> {
    return this.prisma.organization.count({
      where: { deletedAt: null },
    })
  }

  async countUsers(): Promise<number> {
    return this.prisma.user.count({
      where: { deletedAt: null },
    })
  }

  async countActiveUsers(): Promise<number> {
    return this.prisma.user.count({
      where: { deletedAt: null, status: UserStatus.ACTIVE },
    })
  }

  async findAllOrganizations(): Promise<AdminOrganizationDto[]> {
    const organizations = await this.prisma.organization.findMany({
      where: { deletedAt: null },
      include: {
        owner: {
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

    return organizations.map((org) => this.toAdminOrgDto(org))
  }

  async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    })
  }

  async createUser(data: { email: string; name?: string }) {
    const utcTimezoneId = await this.timezonesService.getUtcTimezoneId()
    return this.prisma.user.create({
      data: {
        email: data.email,
        name: data.name || null,
        role: "USER",
        status: UserStatus.ACTIVE,
        timezoneId: utcTimezoneId,
      },
    })
  }

  async activateUser(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { status: UserStatus.ACTIVE },
    })
  }

  async findOrgBySlug(slug: string) {
    return this.prisma.organization.findUnique({
      where: { slug },
    })
  }

  async createOrganization(data: {
    name: string
    slug: string
    ownerId: string
    countryId: string
    defaultLocale: string
  }) {
    return this.prisma.organization.create({
      data: {
        name: data.name,
        slug: data.slug,
        ownerId: data.ownerId,
        countryId: data.countryId,
        defaultLocale: data.defaultLocale,
        status: OrganizationStatus.ACTIVE,
        settings: {},
      },
    })
  }

  async createOwnerMembership(organizationId: string, userId: string) {
    return this.prisma.organizationMember.create({
      data: {
        organizationId,
        userId,
        role: OrganizationRole.OWNER,
        status: "ACTIVE",
        permissions: {},
      },
    })
  }

  async updateMembershipCustomRole(membershipId: string, customRoleId: string) {
    return this.prisma.organizationMember.update({
      where: { id: membershipId },
      data: { customRoleId },
    })
  }

  async setUserCurrentOrg(userId: string, organizationId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { currentOrganizationId: organizationId },
    })
  }
}
