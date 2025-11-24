import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { Invitation, InvitationStatus, UserRole } from "@prisma/client"
import { randomBytes } from "crypto"

@Injectable()
export class InvitationsService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    email: string
    role?: UserRole
    invitedBy: string
    expiresAt?: Date
  }): Promise<Invitation> {
    // Check if invitation already exists for this email
    const existing = await this.prisma.invitation.findFirst({
      where: {
        email: data.email,
        status: InvitationStatus.PENDING,
      },
    })

    if (existing) {
      throw new BadRequestException("Invitation already exists for this email")
    }

    // Generate secure token
    const token = randomBytes(32).toString("hex")
    const expiresAt = data.expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Expires in 7 days

    return this.prisma.invitation.create({
      data: {
        email: data.email,
        token,
        role: data.role || UserRole.USER,
        invitedBy: data.invitedBy,
        status: InvitationStatus.PENDING,
        expiresAt,
      },
    })
  }

  async findAll(invitedBy?: string): Promise<Invitation[]> {
    const where = invitedBy ? { invitedBy } : {}

    return this.prisma.invitation.findMany({
      where,
      include: {
        inviter: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })
  }

  async findByToken(token: string): Promise<Invitation | null> {
    return this.prisma.invitation.findUnique({
      where: { token },
      include: {
        inviter: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })
  }

  async findById(id: string): Promise<Invitation | null> {
    return this.prisma.invitation.findUnique({
      where: { id },
      include: {
        inviter: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })
  }

  async validateInvitation(token: string, email: string): Promise<Invitation> {
    const invitation = await this.findByToken(token)

    if (!invitation) {
      throw new NotFoundException("Invalid invitation token")
    }

    if (invitation.email !== email) {
      throw new ForbiddenException("This invitation is for a different email")
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException("This invitation has already been used")
    }

    if (invitation.expiresAt < new Date()) {
      throw new BadRequestException("This invitation has expired")
    }

    return invitation
  }

  async accept(token: string, userId: string): Promise<Invitation> {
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
    const updatedInvitation = await this.prisma.invitation.update({
      where: { id: invitation.id },
      data: {
        status: InvitationStatus.ACCEPTED,
        acceptedAt: new Date(),
      },
    })

    // Update user role and status based on invitation
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        role: invitation.role,
        status: "ACTIVE",
      },
    })

    return updatedInvitation
  }

  async revoke(id: string, _revokedById: string): Promise<Invitation> {
    const invitation = await this.findById(id)

    if (!invitation) {
      throw new NotFoundException("Invitation not found")
    }

    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException("Cannot revoke this invitation")
    }

    return this.prisma.invitation.update({
      where: { id },
      data: {
        status: InvitationStatus.REVOKED,
      },
    })
  }

  async resend(id: string): Promise<Invitation> {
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

    return this.prisma.invitation.update({
      where: { id },
      data: {
        token,
        expiresAt,
        updatedAt: new Date(),
      },
    })
  }

  async deleteExpired(): Promise<number> {
    const result = await this.prisma.invitation.deleteMany({
      where: {
        status: InvitationStatus.PENDING,
        expiresAt: {
          lt: new Date(),
        },
      },
    })

    return result.count
  }
}
