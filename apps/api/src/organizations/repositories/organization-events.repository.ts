import { Injectable } from "@nestjs/common"
import { OrganizationEventAction, Prisma } from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"

@Injectable()
export class OrganizationEventsRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    action: OrganizationEventAction
    organizationId: string
    userId: string
    targetUserId?: string
    targetTeamId?: string
    metadata?: Record<string, unknown>
  }) {
    return this.prisma.organization_events.create({
      data: {
        action: data.action,
        organization_id: data.organizationId,
        user_id: data.userId,
        target_user_id: data.targetUserId,
        target_team_id: data.targetTeamId,
        metadata: data.metadata as Prisma.InputJsonValue,
      },
    })
  }

  async findByOrganization(organizationId: string, limit: number = 100) {
    return this.prisma.organization_events.findMany({
      where: { organization_id: organizationId },
      take: limit,
      orderBy: { created_at: "desc" },
    })
  }

  async findByUser(userId: string, limit: number = 100) {
    return this.prisma.organization_events.findMany({
      where: { user_id: userId },
      take: limit,
      orderBy: { created_at: "desc" },
    })
  }

  async findByTeam(teamId: string, limit: number = 100) {
    return this.prisma.organization_events.findMany({
      where: { target_team_id: teamId },
      take: limit,
      orderBy: { created_at: "desc" },
    })
  }
}
