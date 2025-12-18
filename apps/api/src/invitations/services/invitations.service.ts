import { randomBytes } from "crypto"

import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common"
import { InvitationStatus, UserRole } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { UsersService } from "../../users/services/users.service"
import { CreateInvitationDto } from "../dtos/create-invitation.dto"
import { InvitationDto, InvitationWithInviterDto } from "../dtos/invitation.dto"
import { InvitationsRepository } from "../repositories/invitations.repository"

@Injectable()
export class InvitationsService {
  constructor(
    @Inject(getLoggerToken(InvitationsService.name))
    private readonly logger: CrocovaLogger,
    private readonly invitationsRepository: InvitationsRepository,
    @Inject(forwardRef(() => UsersService))
    private readonly usersService: UsersService
  ) {}

  async create(data: CreateInvitationDto & { invitedBy: string }): Promise<InvitationDto> {
    // Check if invitation already exists for this email
    const existing = await this.invitationsRepository.findPendingByEmail(data.email)

    if (existing) {
      throw new BadRequestException("Invitation already exists for this email")
    }

    // Generate secure token
    const token = randomBytes(32).toString("hex")
    const expiresAt = data.expiresAt
      ? new Date(data.expiresAt)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Expires in 7 days

    this.logger.log("Invitation created", {
      email: data.email,
      role: data.role || UserRole.USER,
      invitedBy: data.invitedBy,
    })
    return this.invitationsRepository.create({
      email: data.email,
      token,
      role: data.role || UserRole.USER,
      invitedBy: data.invitedBy,
      status: InvitationStatus.PENDING,
      expiresAt,
    })
  }

  async findAll(invitedBy?: string): Promise<InvitationWithInviterDto[]> {
    const where = invitedBy ? { invitedBy } : {}
    return this.invitationsRepository.findAll(where)
  }

  async findByToken(token: string): Promise<InvitationWithInviterDto | null> {
    return this.invitationsRepository.findByToken(token)
  }

  async findById(id: string): Promise<InvitationWithInviterDto | null> {
    return this.invitationsRepository.findById(id)
  }

  async accept(token: string, userId: string): Promise<InvitationDto> {
    const invitation = await this.findByToken(token)

    if (!invitation) {
      throw new NotFoundException("Invalid invitation token")
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException("This invitation has already been processed")
    }

    if (invitation.expiresAt < new Date()) {
      throw new BadRequestException("This invitation has expired")
    }

    // Update invitation status
    const updatedInvitation = await this.invitationsRepository.update(invitation.id, {
      status: InvitationStatus.ACCEPTED,
      acceptedAt: new Date(),
    })

    // Update user role and status based on invitation
    await this.usersService.update(userId, {
      role: invitation.role,
      status: "ACTIVE",
    })

    this.logger.log("Invitation accepted", {
      invitationId: invitation.id,
      email: invitation.email,
      userId,
    })
    return updatedInvitation
  }

  async revoke(id: string, _revokedById: string): Promise<InvitationDto> {
    const invitation = await this.findById(id)

    if (!invitation) {
      throw new NotFoundException("Invitation not found")
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException("Cannot revoke this invitation")
    }

    this.logger.log("Invitation revoked", { invitationId: id })
    return this.invitationsRepository.update(id, {
      status: InvitationStatus.REVOKED,
    })
  }

  async resend(id: string): Promise<InvitationDto> {
    const invitation = await this.findById(id)

    if (!invitation) {
      throw new NotFoundException("Invitation not found")
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException("Cannot resend this invitation")
    }

    // Generate new token and extend expiry
    const token = randomBytes(32).toString("hex")
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7)

    this.logger.log("Invitation resent", { invitationId: id })
    return this.invitationsRepository.update(id, {
      token,
      expiresAt,
      updatedAt: new Date(),
    })
  }
}
