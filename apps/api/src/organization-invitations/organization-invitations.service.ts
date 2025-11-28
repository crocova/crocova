import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { AuditService } from "../audit/audit.service"
import { EmailService } from "../email/email.service"
import { OrganizationRole, InvitationStatus, MemberStatus } from "@prisma/client"
import { randomBytes } from "crypto"

@Injectable()
export class OrganizationInvitationsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
    private emailService: EmailService
  ) {}

  async create(
    organizationId: string,
    invitedByUserId: string,
    data: {
      email: string
      role?: OrganizationRole
      message?: string
    }
  ) {
    // Check if invitation already exists for this email in this org
    const existing = await this.prisma.organization_invitations.findFirst({
      where: {
        organization_id: organizationId,
        email: data.email,
        status: InvitationStatus.PENDING,
      },
    })

    if (existing) {
      throw new BadRequestException("Invitation already exists for this email in this organization")
    }

    // Check if user is already a member
    const existingUser = await this.prisma.user.findUnique({
      where: { email: data.email },
    })

    if (existingUser) {
      const existingMember = await this.prisma.organization_members.findUnique({
        where: {
          organization_id_user_id: {
            organization_id: organizationId,
            user_id: existingUser.id,
          },
        },
      })

      if (existingMember && !existingMember.deleted_at) {
        throw new BadRequestException("User is already a member of this organization")
      }
    }

    // Generate secure token
    const token = randomBytes(32).toString("hex")
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

    const invitation = await this.prisma.organization_invitations.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organization_id: organizationId,
        email: data.email,
        token,
        role: data.role || OrganizationRole.MEMBER,
        status: InvitationStatus.PENDING,
        message: data.message,
        invited_by: invitedByUserId,
        expires_at: expiresAt,
      },
      include: {
        organizations: {
          select: {
            name: true,
            slug: true,
          },
        },
        users: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    })

    await this.auditService.log({
      action: "ORGANIZATION_INVITATION_SENT",
      userId: invitedByUserId,
      metadata: {
        organizationId,
        email: data.email,
        role: data.role || OrganizationRole.MEMBER,
      },
    })

    // Send invitation email
    await this.emailService.sendInvitation({
      to: data.email,
      inviterName: invitation.users?.name || invitation.users?.email || "Someone",
      organizationName: invitation.organizations?.name || "an organization",
      invitationToken: token,
      role: data.role || OrganizationRole.MEMBER,
    })

    return invitation
  }

  async findAll(organizationId: string) {
    return this.prisma.organization_invitations.findMany({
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
  }

  async findByToken(token: string) {
    return this.prisma.organization_invitations.findUnique({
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
  }

  async findPendingByEmail(email: string) {
    return this.prisma.organization_invitations.findFirst({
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
  }

  async validateToken(token: string, email?: string) {
    const invitation = await this.findByToken(token)

    if (!invitation) {
      throw new NotFoundException("Invalid invitation token")
    }

    if (email && invitation.email !== email) {
      throw new ForbiddenException("This invitation is for a different email address")
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException(`This invitation has been ${invitation.status.toLowerCase()}`)
    }

    if (invitation.expires_at < new Date()) {
      // Auto-expire the invitation
      await this.prisma.organization_invitations.update({
        where: { id: invitation.id },
        data: { status: InvitationStatus.EXPIRED },
      })
      throw new BadRequestException("This invitation has expired")
    }

    return {
      valid: true,
      email: invitation.email,
      role: invitation.role,
      organization: invitation.organizations,
    }
  }

  async accept(token: string, userId: string) {
    const invitation = await this.findByToken(token)

    if (!invitation) {
      throw new NotFoundException("Invalid invitation token")
    }

    // Get user email to verify
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      throw new NotFoundException("User not found")
    }

    if (invitation.email !== user.email) {
      throw new ForbiddenException("This invitation is for a different email address")
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException(`This invitation has been ${invitation.status.toLowerCase()}`)
    }

    if (invitation.expires_at < new Date()) {
      throw new BadRequestException("This invitation has expired")
    }

    // Check if already a member (e.g., was added directly)
    const existingMember = await this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: invitation.organization_id,
          user_id: userId,
        },
      },
    })

    if (existingMember && !existingMember.deleted_at) {
      // Just accept the invitation without creating new membership
      await this.prisma.organization_invitations.update({
        where: { id: invitation.id },
        data: {
          status: InvitationStatus.ACCEPTED,
          accepted_at: new Date(),
        },
      })

      return { success: true, organizationId: invitation.organization_id }
    }

    // Create membership
    await this.prisma.organization_members.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organization_id: invitation.organization_id,
        user_id: userId,
        role: invitation.role,
        status: MemberStatus.ACTIVE,
        permissions: {},
        invited_by: invitation.invited_by,
      },
    })

    // Update invitation status
    await this.prisma.organization_invitations.update({
      where: { id: invitation.id },
      data: {
        status: InvitationStatus.ACCEPTED,
        accepted_at: new Date(),
      },
    })

    // Activate user and set current organization if needed
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        status: "ACTIVE",
        ...(user.current_organization_id
          ? {}
          : { current_organization_id: invitation.organization_id }),
      },
    })

    await this.auditService.log({
      action: "ORGANIZATION_INVITATION_ACCEPTED",
      userId,
      metadata: {
        organizationId: invitation.organization_id,
        email: invitation.email,
        role: invitation.role,
      },
    })

    return { success: true, organizationId: invitation.organization_id }
  }

  async revoke(invitationId: string, revokedByUserId: string) {
    const invitation = await this.prisma.organization_invitations.findUnique({
      where: { id: invitationId },
    })

    if (!invitation) {
      throw new NotFoundException("Invitation not found")
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException("Cannot revoke this invitation")
    }

    await this.prisma.organization_invitations.update({
      where: { id: invitationId },
      data: { status: InvitationStatus.REVOKED },
    })

    await this.auditService.log({
      action: "ORGANIZATION_INVITATION_REVOKED",
      userId: revokedByUserId,
      metadata: {
        organizationId: invitation.organization_id,
        email: invitation.email,
        invitationId,
      },
    })

    return { success: true }
  }

  async resend(invitationId: string) {
    const invitation = await this.prisma.organization_invitations.findUnique({
      where: { id: invitationId },
      include: {
        organizations: {
          select: { name: true },
        },
        users: {
          select: { name: true, email: true },
        },
      },
    })

    if (!invitation) {
      throw new NotFoundException("Invitation not found")
    }

    if (invitation.status !== InvitationStatus.PENDING && invitation.status !== InvitationStatus.EXPIRED) {
      throw new BadRequestException("Cannot resend this invitation")
    }

    // Generate new token and extend expiry
    const token = randomBytes(32).toString("hex")
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

    const updated = await this.prisma.organization_invitations.update({
      where: { id: invitationId },
      data: {
        token,
        expires_at: expiresAt,
        status: InvitationStatus.PENDING,
      },
    })

    // Send invitation email
    await this.emailService.sendInvitation({
      to: invitation.email,
      inviterName: invitation.users?.name || invitation.users?.email || "Someone",
      organizationName: invitation.organizations?.name || "an organization",
      invitationToken: token,
      role: invitation.role,
    })

    return updated
  }
}
