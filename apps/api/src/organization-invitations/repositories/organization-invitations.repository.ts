import { randomBytes } from "crypto"

import { Injectable } from "@nestjs/common"
import {
  InvitationStatus,
  MemberStatus,
  organization_invitations,
  OrganizationRole,
} from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import {
  OrganizationInvitationDto,
  OrganizationInvitationWithDetailsDto,
  OrganizationSummaryDto,
} from "../dtos/organization-invitation.dto"

type InvitationWithRelations = organization_invitations & {
  organizations?: { id: string; name: string; slug: string; description?: string | null }
  users?: { id: string; name: string | null; email: string; image?: string | null }
}

@Injectable()
export class OrganizationInvitationsRepository {
  constructor(private prisma: PrismaService) {}

  private toDto(invitation: organization_invitations): OrganizationInvitationDto {
    return plainToInstance(
      OrganizationInvitationDto,
      {
        ...invitation,
        organizationId: invitation.organization_id,
        invitedBy: invitation.invited_by,
        expiresAt: invitation.expires_at,
        acceptedAt: invitation.accepted_at,
        createdAt: invitation.created_at,
        updatedAt: invitation.updated_at,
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
        organizationId: invitation.organization_id,
        invitedBy: invitation.invited_by,
        expiresAt: invitation.expires_at,
        acceptedAt: invitation.accepted_at,
        createdAt: invitation.created_at,
        updatedAt: invitation.updated_at,
        organization: invitation.organizations
          ? plainToInstance(OrganizationSummaryDto, invitation.organizations, {
              excludeExtraneousValues: true,
            })
          : undefined,
        inviter: invitation.users
          ? plainToInstance(
              UserSummaryDto,
              { ...invitation.users, image: invitation.users.image || null },
              { excludeExtraneousValues: true }
            )
          : undefined,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(id: string): Promise<OrganizationInvitationDto | null> {
    const invitation = await this.prisma.organization_invitations.findUnique({
      where: { id },
    })

    return invitation ? this.toDto(invitation) : null
  }

  async findByToken(token: string): Promise<OrganizationInvitationWithDetailsDto | null> {
    const invitation = await this.prisma.organization_invitations.findUnique({
      where: { token },
      include: {
        organizations: {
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
    const invitation = await this.prisma.organization_invitations.findFirst({
      where: {
        organization_id: organizationId,
        email,
        status: InvitationStatus.PENDING,
      },
    })

    return invitation ? this.toDto(invitation) : null
  }

  async findPendingByEmail(email: string): Promise<OrganizationInvitationWithDetailsDto | null> {
    const invitation = await this.prisma.organization_invitations.findFirst({
      where: {
        email,
        status: InvitationStatus.PENDING,
        expires_at: { gt: new Date() },
      },
      include: {
        organizations: {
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
    const invitations = await this.prisma.organization_invitations.findMany({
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
          },
        },
      },
      orderBy: { created_at: "desc" },
    })

    return invitations.map((inv) => this.toWithDetailsDto(inv))
  }

  async create(data: {
    organizationId: string
    email: string
    token: string
    role: OrganizationRole
    invitedBy: string
    expiresAt: Date
    message?: string
  }): Promise<OrganizationInvitationWithDetailsDto> {
    const invitation = await this.prisma.organization_invitations.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organization_id: data.organizationId,
        email: data.email,
        token: data.token,
        role: data.role,
        status: InvitationStatus.PENDING,
        message: data.message,
        invited_by: data.invitedBy,
        expires_at: data.expiresAt,
      },
      include: {
        organizations: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        users: {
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
    await this.prisma.organization_invitations.update({
      where: { id },
      data: {
        status,
        ...(acceptedAt && { accepted_at: acceptedAt }),
      },
    })
  }

  async updateTokenAndExpiry(
    id: string,
    token: string,
    expiresAt: Date
  ): Promise<OrganizationInvitationDto> {
    const invitation = await this.prisma.organization_invitations.update({
      where: { id },
      data: {
        token,
        expires_at: expiresAt,
        status: InvitationStatus.PENDING,
      },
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
    return this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: organizationId,
          user_id: userId,
        },
      },
    })
  }

  async createMembership(data: {
    organizationId: string
    userId: string
    role: OrganizationRole
    invitedBy: string
  }) {
    return this.prisma.organization_members.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organization_id: data.organizationId,
        user_id: data.userId,
        role: data.role,
        status: MemberStatus.ACTIVE,
        permissions: {},
        invited_by: data.invitedBy,
      },
    })
  }

  async activateUserAndSetOrg(userId: string, organizationId: string, hasCurrentOrg: boolean) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        status: "ACTIVE",
        ...(hasCurrentOrg ? {} : { current_organization_id: organizationId }),
      },
    })
  }

  async getInvitationWithOrganization(
    invitationId: string
  ): Promise<OrganizationInvitationWithDetailsDto | null> {
    const invitation = await this.prisma.organization_invitations.findUnique({
      where: { id: invitationId },
      include: {
        organizations: {
          select: { id: true, name: true, slug: true },
        },
        users: {
          select: { id: true, name: true, email: true },
        },
      },
    })

    return invitation ? this.toWithDetailsDto(invitation) : null
  }
}
