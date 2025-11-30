import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import { OrganizationRole, organizations, OrganizationStatus, UserStatus } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos"
import { PrismaService } from "../../prisma/prisma.service"
import { AdminOrganizationDto } from "../dtos"

type OrgWithOwnerAndCount = organizations & {
  users_organizations_owner_idTousers: {
    id: string
    name: string | null
    email: string
    image: string | null
  } | null
  _count: { organization_members: number }
}

@Injectable()
export class AdminRepository {
  constructor(private prisma: PrismaService) {}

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
        memberCount: org._count.organization_members,
        owner: org.users_organizations_owner_idTousers
          ? plainToInstance(UserSummaryDto, org.users_organizations_owner_idTousers, {
              excludeExtraneousValues: true,
            })
          : null,
        createdAt: org.created_at,
      },
      { excludeExtraneousValues: true }
    )
  }

  async countOrganizations(): Promise<number> {
    return this.prisma.organizations.count({
      where: { deleted_at: null },
    })
  }

  async countUsers(): Promise<number> {
    return this.prisma.user.count({
      where: { deleted_at: null },
    })
  }

  async countActiveUsers(): Promise<number> {
    return this.prisma.user.count({
      where: { deleted_at: null, status: UserStatus.ACTIVE },
    })
  }

  async findAllOrganizations(): Promise<AdminOrganizationDto[]> {
    const organizations = await this.prisma.organizations.findMany({
      where: { deleted_at: null },
      include: {
        users_organizations_owner_idTousers: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        _count: {
          select: { organization_members: true },
        },
      },
      orderBy: { created_at: "desc" },
    })

    return organizations.map((org) => this.toAdminOrgDto(org))
  }

  async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    })
  }

  async createUser(data: { email: string; name?: string }) {
    return this.prisma.user.create({
      data: {
        id: randomBytes(12).toString("hex"),
        email: data.email,
        name: data.name || null,
        role: "USER",
        status: UserStatus.ACTIVE,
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
    return this.prisma.organizations.findUnique({
      where: { slug },
    })
  }

  async createOrganization(data: { name: string; slug: string; ownerId: string }) {
    return this.prisma.organizations.create({
      data: {
        id: randomBytes(12).toString("hex"),
        name: data.name,
        slug: data.slug,
        owner_id: data.ownerId,
        status: OrganizationStatus.ACTIVE,
        settings: {},
      },
    })
  }

  async createOwnerMembership(organizationId: string, userId: string) {
    return this.prisma.organization_members.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organization_id: organizationId,
        user_id: userId,
        role: OrganizationRole.OWNER,
        status: "ACTIVE",
        permissions: {},
      },
    })
  }

  async setUserCurrentOrg(userId: string, organizationId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { current_organization_id: organizationId },
    })
  }
}
