import { randomBytes } from "crypto"

import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { InvitationStatus, OrganizationRole } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { EmailService } from "../../email/email.service"
import { OrganizationEventsService } from "../../organizations/services/organization-events.service"
import { CreateOrganizationInvitationDto } from "../dtos/create-organization-invitation.dto"
import {
  AcceptInvitationResponseDto,
  OrganizationInvitationDto,
  OrganizationInvitationWithDetailsDto,
  ValidateTokenResponseDto,
} from "../dtos/organization-invitation.dto"
import { OrganizationInvitationsRepository } from "../repositories/organization-invitations.repository"

@Injectable()
export class OrganizationInvitationsService {
  constructor(
    @Inject(getLoggerToken(OrganizationInvitationsService.name))
    private readonly logger: CrocovaLogger,
    private readonly organizationInvitationsRepository: OrganizationInvitationsRepository,
    private readonly organizationEventsService: OrganizationEventsService,
    private readonly emailService: EmailService
  ) {}

  // Helper to redact email for logging - show first char + domain
  private redactEmail(email: string): string {
    const [local, domain] = email.split("@")
    if (!domain) return "***"
    return `${local[0] || ""}***@${domain}`
  }

  async create(
    organizationId: string,
    invitedByUserId: string,
    data: CreateOrganizationInvitationDto
  ): Promise<OrganizationInvitationWithDetailsDto> {
    // Check if invitation already exists for this email in this org
    const existing = await this.organizationInvitationsRepository.findPendingByEmailInOrg(
      organizationId,
      data.email
    )

    if (existing) {
      throw new BadRequestException("Invitation already exists for this email in this organization")
    }

    // Check if user is already a member
    const existingUser = await this.organizationInvitationsRepository.findUserByEmail(data.email)

    if (existingUser) {
      const existingMember = await this.organizationInvitationsRepository.findExistingMember(
        organizationId,
        existingUser.id
      )

      if (existingMember && !existingMember.deletedAt) {
        throw new BadRequestException("User is already a member of this organization")
      }
    }

    // Validate customRoleId if provided
    let customRole = null
    if (data.customRoleId) {
      customRole = await this.organizationInvitationsRepository.findCustomRole(
        data.customRoleId,
        organizationId
      )
      if (!customRole) {
        throw new BadRequestException("Invalid custom role ID for this organization")
      }
    }

    // Determine legacy role: if customRoleId provided, map to legacy enum for backward compat
    const legacyRole =
      this.mapCustomRoleToLegacyEnum(customRole) || data.role || OrganizationRole.MEMBER

    // Generate secure token
    const token = randomBytes(32).toString("hex")
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

    const invitation = await this.organizationInvitationsRepository.create({
      organizationId,
      email: data.email,
      token,
      role: legacyRole,
      customRoleId: data.customRoleId,
      invitedBy: invitedByUserId,
      expiresAt,
      message: data.message,
      timezoneId: data.timezoneId,
    })
    this.logger.log("Organization invitation created", {
      organizationId,
      email: this.redactEmail(data.email),
      role: legacyRole,
      customRoleId: data.customRoleId,
    })

    await this.organizationEventsService.logInvitationSent(
      organizationId,
      invitedByUserId,
      data.email,
      legacyRole
    )

    // Send invitation email
    await this.emailService.sendInvitation({
      to: data.email,
      inviterName: invitation.inviter?.name || invitation.inviter?.email || "Someone",
      organizationName: invitation.organization?.name || "an organization",
      invitationToken: token,
      role: legacyRole,
    })

    return invitation
  }

  /**
   * Map custom role to legacy OrganizationRole enum for backward compatibility.
   * Only system roles map to their named enum values. Non-system roles always map to MEMBER
   * to prevent privilege escalation via custom role names.
   */
  private mapCustomRoleToLegacyEnum(
    role?: { name: string; isSystem: boolean } | null
  ): OrganizationRole | null {
    if (!role?.name) return null
    // Non-system roles always map to MEMBER regardless of name
    if (!role.isSystem) return OrganizationRole.MEMBER
    const roleNameUpper = role.name.toUpperCase()
    if (roleNameUpper === "ADMIN") return OrganizationRole.ADMIN
    if (roleNameUpper === "VIEWER") return OrganizationRole.VIEWER
    return OrganizationRole.MEMBER
  }

  async findAll(organizationId: string): Promise<OrganizationInvitationWithDetailsDto[]> {
    return this.organizationInvitationsRepository.findAll(organizationId)
  }

  async findByToken(token: string): Promise<OrganizationInvitationWithDetailsDto | null> {
    return this.organizationInvitationsRepository.findByToken(token)
  }

  async findPendingByEmail(email: string): Promise<OrganizationInvitationWithDetailsDto | null> {
    return this.organizationInvitationsRepository.findPendingByEmail(email)
  }

  async validateToken(token: string, email?: string): Promise<ValidateTokenResponseDto> {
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

    if (invitation.expiresAt < new Date()) {
      // Auto-expire the invitation
      await this.organizationInvitationsRepository.updateStatus(
        invitation.id,
        InvitationStatus.EXPIRED
      )
      throw new BadRequestException("This invitation has expired")
    }

    return {
      valid: true,
      email: invitation.email,
      role: invitation.role,
      customRole: invitation.customRole,
      organization: invitation.organization,
    }
  }

  async accept(token: string, userId: string): Promise<AcceptInvitationResponseDto> {
    const invitation = await this.findByToken(token)

    if (!invitation) {
      throw new NotFoundException("Invalid invitation token")
    }

    // Get user email to verify
    const user = await this.organizationInvitationsRepository.findUserById(userId)

    if (!user) {
      throw new NotFoundException("User not found")
    }

    if (invitation.email !== user.email) {
      throw new ForbiddenException("This invitation is for a different email address")
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException(`This invitation has been ${invitation.status.toLowerCase()}`)
    }

    if (invitation.expiresAt < new Date()) {
      throw new BadRequestException("This invitation has expired")
    }

    // Check if already a member (e.g., was added directly)
    const existingMember = await this.organizationInvitationsRepository.findExistingMember(
      invitation.organizationId,
      userId
    )

    if (existingMember && !existingMember.deletedAt) {
      // Just accept the invitation without creating new membership
      await this.organizationInvitationsRepository.updateStatus(
        invitation.id,
        InvitationStatus.ACCEPTED,
        new Date()
      )

      return { success: true, organizationId: invitation.organizationId }
    }

    // Create membership with custom role if assigned
    await this.organizationInvitationsRepository.createMembership({
      organizationId: invitation.organizationId,
      userId,
      role: invitation.role,
      customRoleId: invitation.customRoleId,
      invitedBy: invitation.invitedBy,
    })

    // Update invitation status
    await this.organizationInvitationsRepository.updateStatus(
      invitation.id,
      InvitationStatus.ACCEPTED,
      new Date()
    )

    // Activate user and set current organization if needed
    await this.organizationInvitationsRepository.activateUserAndSetOrg(
      userId,
      invitation.organizationId,
      !!user.currentOrganizationId
    )

    await this.organizationEventsService.logInvitationAccepted(
      invitation.organizationId,
      userId,
      invitation.email,
      invitation.role
    )

    this.logger.log("Organization invitation accepted", {
      organizationId: invitation.organizationId,
      email: this.redactEmail(invitation.email),
    })
    return { success: true, organizationId: invitation.organizationId }
  }

  async revoke(invitationId: string, revokedByUserId: string): Promise<{ success: boolean }> {
    const invitation = await this.organizationInvitationsRepository.findById(invitationId)

    if (!invitation) {
      throw new NotFoundException("Invitation not found")
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException("Cannot revoke this invitation")
    }

    await this.organizationInvitationsRepository.updateStatus(
      invitationId,
      InvitationStatus.REVOKED
    )

    await this.organizationEventsService.logInvitationRevoked(
      invitation.organizationId,
      revokedByUserId,
      invitation.email,
      invitationId
    )

    this.logger.log("Organization invitation revoked", {
      invitationId,
      organizationId: invitation.organizationId,
    })
    return { success: true }
  }

  async resend(invitationId: string): Promise<OrganizationInvitationDto> {
    const invitation =
      await this.organizationInvitationsRepository.getInvitationWithOrganization(invitationId)

    if (!invitation) {
      throw new NotFoundException("Invitation not found")
    }

    if (
      invitation.status !== InvitationStatus.PENDING &&
      invitation.status !== InvitationStatus.EXPIRED
    ) {
      throw new BadRequestException("Cannot resend this invitation")
    }

    // Generate new token and extend expiry
    const token = randomBytes(32).toString("hex")
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

    const updated = await this.organizationInvitationsRepository.updateTokenAndExpiry(
      invitationId,
      token,
      expiresAt
    )

    // Send invitation email
    await this.emailService.sendInvitation({
      to: invitation.email,
      inviterName: invitation.inviter?.name || invitation.inviter?.email || "Someone",
      organizationName: invitation.organization?.name || "an organization",
      invitationToken: token,
      role: invitation.role,
    })

    this.logger.log("Organization invitation resent", {
      invitationId,
      email: this.redactEmail(invitation.email),
    })
    return updated
  }
}
