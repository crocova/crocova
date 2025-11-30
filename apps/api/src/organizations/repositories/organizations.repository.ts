import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import {
  organization_members,
  OrganizationRole,
  organizations,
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

type OrganizationWithRelations = organizations & {
  _count?: { organization_members: number; teams: number }
  users_organizations_owner_idTousers?: {
    id: string
    name: string | null
    email: string
    image: string | null
  } | null
}

type MembershipWithOrganization = organization_members & {
  organizations: organizations & { _count: { organization_members: number } }
}

@Injectable()
export class OrganizationsRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(org: organizations): OrganizationDto {
    return plainToInstance(
      OrganizationDto,
      {
        ...org,
        ownerId: org.owner_id,
        planValidUntil: org.plan_valid_until,
        createdAt: org.created_at,
        updatedAt: org.updated_at,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithDetailsDto(org: OrganizationWithRelations): OrganizationWithDetailsDto {
    return plainToInstance(
      OrganizationWithDetailsDto,
      {
        ...org,
        ownerId: org.owner_id,
        planValidUntil: org.plan_valid_until,
        createdAt: org.created_at,
        updatedAt: org.updated_at,
        memberCount: org._count?.organization_members,
        teamCount: org._count?.teams,
        owner: org.users_organizations_owner_idTousers
          ? plainToInstance(UserSummaryDto, org.users_organizations_owner_idTousers, {
              excludeExtraneousValues: true,
            })
          : undefined,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithUserRoleDto(membership: MembershipWithOrganization): OrganizationWithUserRoleDto {
    const org = membership.organizations
    return plainToInstance(
      OrganizationWithUserRoleDto,
      {
        ...org,
        ownerId: org.owner_id,
        planValidUntil: org.plan_valid_until,
        createdAt: org.created_at,
        updatedAt: org.updated_at,
        memberCount: org._count?.organization_members,
        userRole: membership.role,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(id: string): Promise<OrganizationWithDetailsDto | null> {
    const org = await this.prisma.organizations.findUnique({
      where: { id, deleted_at: null },
      include: {
        _count: {
          select: {
            organization_members: true,
            teams: true,
          },
        },
        users_organizations_owner_idTousers: {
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
    const org = await this.prisma.organizations.findUnique({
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
    const org = await this.prisma.organizations.create({
      data: {
        id: randomBytes(12).toString("hex"),
        name: data.name,
        slug: data.slug,
        description: data.description,
        website: data.website,
        billingEmail: data.billingEmail,
        owner_id: data.ownerId,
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
      const org = await tx.organizations.create({
        data: {
          id: orgId,
          name: data.name,
          slug: data.slug,
          description: data.description,
          website: data.website,
          billingEmail: data.billingEmail,
          owner_id: data.ownerId,
          status: OrganizationStatus.ACTIVE,
          settings: {},
        },
      })

      // Add user as owner member
      await tx.organization_members.create({
        data: {
          id: memberId,
          organization_id: org.id,
          user_id: data.ownerId,
          role: OrganizationRole.OWNER,
          status: "ACTIVE",
          permissions: {},
        },
      })

      // Set as user's current organization
      if (setAsCurrentOrg) {
        await tx.user.update({
          where: { id: data.ownerId },
          data: { current_organization_id: org.id },
        })
      }

      return org
    })

    return this.toDto(organization)
  }

  async update(id: string, data: Prisma.organizationsUpdateInput): Promise<OrganizationDto> {
    const org = await this.prisma.organizations.update({
      where: { id },
      data,
    })

    return this.toDto(org)
  }

  async softDelete(id: string): Promise<{ success: boolean }> {
    return this.prisma.$transaction(async (tx) => {
      // Soft delete the organization
      await tx.organizations.update({
        where: { id },
        data: { deleted_at: new Date(), status: OrganizationStatus.ARCHIVED },
      })

      // Clear current_organization_id for users in this org
      await tx.user.updateMany({
        where: { current_organization_id: id },
        data: { current_organization_id: null },
      })

      return { success: true }
    })
  }

  async findMembershipsByUserId(userId: string): Promise<OrganizationWithUserRoleDto[]> {
    const memberships = await this.prisma.organization_members.findMany({
      where: {
        user_id: userId,
        deleted_at: null,
        status: "ACTIVE",
      },
      include: {
        organizations: {
          include: {
            _count: {
              select: { organization_members: true },
            },
          },
        },
      },
    })

    return memberships.map((m) => this.toWithUserRoleDto(m))
  }

  async findMembership(organizationId: string, userId: string) {
    return this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: organizationId,
          user_id: userId,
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
      data: { current_organization_id: organizationId },
    })
  }
}
