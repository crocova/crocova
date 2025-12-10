import { Injectable } from "@nestjs/common"
import { OrganizationEventAction, Prisma } from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"

@Injectable()
export class OrganizationEventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    action: OrganizationEventAction
    organizationId: string
    userId: string
    targetUserId?: string
    targetTeamId?: string
    metadata?: Record<string, unknown>
  }) {
    return this.prisma.organizationEvent.create({
      data: {
        action: data.action,
        organizationId: data.organizationId,
        userId: data.userId,
        targetUserId: data.targetUserId,
        targetTeamId: data.targetTeamId,
        metadata: data.metadata as Prisma.InputJsonValue,
      },
    })
  }

  async findByOrganization(organizationId: string, limit: number = 100) {
    return this.prisma.organizationEvent.findMany({
      where: { organizationId },
      take: limit,
      orderBy: { createdAt: "desc" },
    })
  }

  async findByUser(userId: string, limit: number = 100) {
    return this.prisma.organizationEvent.findMany({
      where: { userId },
      take: limit,
      orderBy: { createdAt: "desc" },
    })
  }

  async findByTeam(teamId: string, limit: number = 100) {
    return this.prisma.organizationEvent.findMany({
      where: { targetTeamId: teamId },
      take: limit,
      orderBy: { createdAt: "desc" },
    })
  }
}
