import { Injectable } from "@nestjs/common"
import { Invitation, InvitationStatus, Prisma, UserRole } from "@prisma/client"
import { plainToInstance } from "class-transformer"

import { UserSummaryDto } from "../../common/dtos/user-summary.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { InvitationDto, InvitationWithInviterDto } from "../dtos/invitation.dto"

type InvitationWithRelations = Invitation & {
  inviter?: { id: string; name: string | null; email: string } | null
  user?: { id: string; name: string | null; email: string } | null
}

@Injectable()
export class InvitationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toDto(invitation: Invitation): InvitationDto {
    return plainToInstance(InvitationDto, invitation, { excludeExtraneousValues: true })
  }

  private toWithInviterDto(invitation: InvitationWithRelations): InvitationWithInviterDto {
    return plainToInstance(
      InvitationWithInviterDto,
      {
        ...invitation,
        inviter: invitation.inviter
          ? plainToInstance(
              UserSummaryDto,
              { ...invitation.inviter, image: null },
              { excludeExtraneousValues: true }
            )
          : undefined,
        user: invitation.user
          ? plainToInstance(
              UserSummaryDto,
              { ...invitation.user, image: null },
              { excludeExtraneousValues: true }
            )
          : undefined,
      },
      { excludeExtraneousValues: true }
    )
  }

  async findById(id: string): Promise<InvitationWithInviterDto | null> {
    const invitation = await this.prisma.invitation.findUnique({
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

    return invitation ? this.toWithInviterDto(invitation) : null
  }

  async findByToken(token: string): Promise<InvitationWithInviterDto | null> {
    const invitation = await this.prisma.invitation.findUnique({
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

    return invitation ? this.toWithInviterDto(invitation) : null
  }

  async findPendingByEmail(email: string): Promise<InvitationDto | null> {
    const invitation = await this.prisma.invitation.findFirst({
      where: {
        email,
        status: InvitationStatus.PENDING,
      },
    })

    return invitation ? this.toDto(invitation) : null
  }

  async findAll(where?: Prisma.InvitationWhereInput): Promise<InvitationWithInviterDto[]> {
    const invitations = await this.prisma.invitation.findMany({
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

    return invitations.map((inv) => this.toWithInviterDto(inv))
  }

  async create(data: {
    email: string
    token: string
    role: UserRole
    invitedBy: string
    status: InvitationStatus
    expiresAt: Date
  }): Promise<InvitationDto> {
    const invitation = await this.prisma.invitation.create({
      data,
    })

    return this.toDto(invitation)
  }

  async update(id: string, data: Prisma.InvitationUpdateInput): Promise<InvitationDto> {
    const invitation = await this.prisma.invitation.update({
      where: { id },
      data,
    })

    return this.toDto(invitation)
  }

  async deleteExpired(): Promise<number> {
    const result = await this.prisma.invitation.updateMany({
      where: {
        status: InvitationStatus.PENDING,
        expiresAt: {
          lt: new Date(),
        },
        deletedAt: null,
      },
      data: { deletedAt: new Date() },
    })

    return result.count
  }
}
