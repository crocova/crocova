import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import {
  Organization,
  OrganizationMember,
  OrganizationRole,
  OrganizationStatus,
  Prisma,
} from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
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
}

type MembershipWithOrganization = OrganizationMember & {
  organization: Organization & { _count: { members: number } }
}

@Injectable()
export class OrganizationsRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(org: Organization): OrganizationDto {
    return plainToInstance(OrganizationDto, org, { excludeExtraneousValues: true })
  }

  private toWithDetailsDto(org: OrganizationWithRelations): OrganizationWithDetailsDto {
    return plainToInstance(
      OrganizationWithDetailsDto,
      {
        ...org,
        memberCount: org._count?.members,
        teamCount: org._count?.teams,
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
        userRole: membership.role,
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
      },
    })

    return org ? this.toWithDetailsDto(org) : null
  }

  async findBySlug(slug: string): Promise<OrganizationDto | null> {
    const org = await this.prisma.organization.findUnique({
      where: { slug },
    })

    return org ? this.toDto(org) : null
  }

  async create(data: {
    name: string
    slug: string
    description?: string
    website?: string
    billingEmail?: string
    ownerId: string
  }): Promise<OrganizationDto> {
    const org = await this.prisma.organization.create({
      data: {
        id: randomBytes(12).toString("hex"),
        name: data.name,
        slug: data.slug,
        description: data.description,
        website: data.website,
        billingEmail: data.billingEmail,
        ownerId: data.ownerId,
        status: OrganizationStatus.ACTIVE,
        settings: {},
      },
    })

    return this.toDto(org)
  }

  async createWithOwnerMembership(
    data: {
      name: string
      slug: string
      description?: string
      website?: string
      billingEmail?: string
      ownerId: string
    },
    setAsCurrentOrg: boolean = true
  ): Promise<OrganizationDto> {
    const orgId = randomBytes(12).toString("hex")
    const memberId = randomBytes(12).toString("hex")

    const organization = await this.prisma.$transaction(async (tx) => {
      // Create organization
      const org = await tx.organization.create({
        data: {
          id: orgId,
          name: data.name,
          slug: data.slug,
          description: data.description,
          website: data.website,
          billingEmail: data.billingEmail,
          ownerId: data.ownerId,
          status: OrganizationStatus.ACTIVE,
          settings: {},
        },
      })

      // Add user as owner member
      await tx.organizationMember.create({
        data: {
          id: memberId,
          organizationId: org.id,
          userId: data.ownerId,
          role: OrganizationRole.OWNER,
          status: "ACTIVE",
          permissions: {},
        },
      })

      // Set as user's current organization
      if (setAsCurrentOrg) {
        await tx.user.update({
          where: { id: data.ownerId },
          data: { currentOrganizationId: org.id },
        })
      }

      return org
    })

    return this.toDto(organization)
  }

  async update(id: string, data: Prisma.OrganizationUpdateInput): Promise<OrganizationDto> {
    const org = await this.prisma.organization.update({
      where: { id },
      data,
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
      },
      include: {
        organization: {
          include: {
            _count: {
              select: { members: true },
            },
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
