import { Injectable } from "@nestjs/common"
import {
  CustomRole,
  InvitationStatus,
  MemberStatus,
  OrganizationInvitation,
  Prisma,
  Timezone,
} from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { TimezoneDto } from "../../timezones/dto/timezone.dto"
import {
  CustomRoleSummaryDto,
  OrganizationInvitationDto,
  OrganizationInvitationWithDetailsDto,
  OrganizationSummaryDto,
} from "../dtos/organization-invitation.dto"

type InvitationWithRelations = OrganizationInvitation & {
  organization?: { id: string; name: string; slug: string; description?: string | null }
  inviter?: { id: string; name: string | null; email: string; image?: string | null }
  timezone: Timezone
  customRole?: Pick<CustomRole, "id" | "name" | "description" | "color"> | null
}

// Include timezone and customRole relations for all queries
const invitationInclude = {
  timezone: true,
  customRole: {
    select: {
      id: true,
      name: true,
      description: true,
      color: true,
    },
  },
} satisfies Prisma.OrganizationInvitationInclude

@Injectable()
export class OrganizationInvitationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(invitation: InvitationWithRelations): OrganizationInvitationDto {
    return plainToInstance(
      OrganizationInvitationDto,
      {
        ...invitation,
        timezone: plainToInstance(TimezoneDto, invitation.timezone, {
          excludeExtraneousValues: true,
        }),
        customRole: invitation.customRole
          ? plainToInstance(CustomRoleSummaryDto, invitation.customRole, {
              excludeExtraneousValues: true,
            })
          : null,
      },
      { excludeExtraneousValues: true }
    )
  }

  private toWithDetailsDto(
    invitation: InvitationWithRelations
  ): OrganizationInvitationWithDetailsDto {
    return plainToInstance(
      OrganizationInvitationWithDetailsDto,
      {
        ...invitation,
        organization: invitation.organization
          ? plainToInstance(OrganizationSummaryDto, invitation.organization, {
              excludeExtraneousValues: true,
            })
          : undefined,
        inviter: invitation.inviter
          ? plainToInstance(
              UserSummaryDto,
              { ...invitation.inviter, image: invitation.inviter.image || null },
              { excludeExtraneousValues: true }
            )
          : undefined,
        timezone: plainToInstance(TimezoneDto, invitation.timezone, {
          excludeExtraneousValues: true,
        }),
        customRole: invitation.customRole
          ? plainToInstance(CustomRoleSummaryDto, invitation.customRole, {
              excludeExtraneousValues: true,
            })
          : null,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(id: string): Promise<OrganizationInvitationDto | null> {
    const invitation = await this.prisma.organizationInvitation.findUnique({
      where: { id },
      include: invitationInclude,
    })

    return invitation ? this.toDto(invitation) : null
  }

  async findByToken(token: string): Promise<OrganizationInvitationWithDetailsDto | null> {
    const invitation = await this.prisma.organizationInvitation.findUnique({
      where: { token },
      include: {
        ...invitationInclude,
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
          },
        },
      },
    })

    return invitation ? this.toWithDetailsDto(invitation) : null
  }

  async findPendingByEmailInOrg(
    organizationId: string,
    email: string
  ): Promise<OrganizationInvitationDto | null> {
    const invitation = await this.prisma.organizationInvitation.findFirst({
      where: {
        organizationId,
        email,
        status: InvitationStatus.PENDING,
      },
      include: invitationInclude,
    })

    return invitation ? this.toDto(invitation) : null
  }

  async findPendingByEmail(email: string): Promise<OrganizationInvitationWithDetailsDto | null> {
    const invitation = await this.prisma.organizationInvitation.findFirst({
      where: {
        email,
        status: InvitationStatus.PENDING,
        expiresAt: { gt: new Date() },
      },
      include: {
        ...invitationInclude,
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    })

    return invitation ? this.toWithDetailsDto(invitation) : null
  }

  async findAll(organizationId: string): Promise<OrganizationInvitationWithDetailsDto[]> {
    const invitations = await this.prisma.organizationInvitation.findMany({
      where: {
        organizationId,
        deletedAt: null,
      },
      include: {
        ...invitationInclude,
        inviter: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return invitations.map((inv) => this.toWithDetailsDto(inv))
  }

  async create(data: {
    organizationId: string
    email: string
    token: string
    customRoleId?: string
    invitedBy: string
    expiresAt: Date
    message?: string
    timezoneId: string
  }): Promise<OrganizationInvitationWithDetailsDto> {
    const invitation = await this.prisma.organizationInvitation.create({
      data: {
        organizationId: data.organizationId,
        email: data.email,
        token: data.token,
        customRoleId: data.customRoleId,
        status: InvitationStatus.PENDING,
        message: data.message,
        invitedBy: data.invitedBy,
        expiresAt: data.expiresAt,
        timezoneId: data.timezoneId,
      },
      include: {
        ...invitationInclude,
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        inviter: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    return this.toWithDetailsDto(invitation)
  }

  async updateStatus(id: string, status: InvitationStatus, acceptedAt?: Date): Promise<void> {
    await this.prisma.organizationInvitation.update({
      where: { id },
      data: {
        status,
        ...(acceptedAt && { acceptedAt }),
      },
    })
  }

  async updateTokenAndExpiry(
    id: string,
    token: string,
    expiresAt: Date
  ): Promise<OrganizationInvitationDto> {
    const invitation = await this.prisma.organizationInvitation.update({
      where: { id },
      data: {
        token,
        expiresAt,
        status: InvitationStatus.PENDING,
      },
      include: invitationInclude,
    })

    return this.toDto(invitation)
  }

  async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    })
  }

  async findUserById(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
    })
  }

  async findExistingMember(organizationId: string, userId: string) {
    return this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
    })
  }

  async createMembership(data: {
    organizationId: string
    userId: string
    customRoleId?: string | null
    invitedBy: string
  }) {
    return this.prisma.organizationMember.create({
      data: {
        organizationId: data.organizationId,
        userId: data.userId,
        customRoleId: data.customRoleId,
        status: MemberStatus.ACTIVE,
        invitedBy: data.invitedBy,
      },
    })
  }

  async activateUserAndSetOrg(userId: string, organizationId: string, hasCurrentOrg: boolean) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        status: "ACTIVE",
        ...(hasCurrentOrg ? {} : { currentOrganizationId: organizationId }),
      },
    })
  }

  async getInvitationWithOrganization(
    invitationId: string
  ): Promise<OrganizationInvitationWithDetailsDto | null> {
    const invitation = await this.prisma.organizationInvitation.findUnique({
      where: { id: invitationId },
      include: {
        ...invitationInclude,
        organization: {
          select: { id: true, name: true, slug: true },
        },
        inviter: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    return invitation ? this.toWithDetailsDto(invitation) : null
  }

  /**
   * Find the default custom role for an organization.
   */
  async findDefaultRole(organizationId: string): Promise<{ id: string } | null> {
    return this.prisma.customRole.findFirst({
      where: {
        organizationId,
        isDefault: true,
        deletedAt: null,
      },
      select: { id: true },
    })
  }

  /**
   * Find a custom role by ID within an organization.
   */
  async findCustomRole(
    roleId: string,
    organizationId: string
  ): Promise<Pick<CustomRole, "id" | "name" | "description" | "color" | "isSystem"> | null> {
    return this.prisma.customRole.findFirst({
      where: {
        id: roleId,
        organizationId,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        description: true,
        color: true,
        isSystem: true,
      },
    })
  }
}
