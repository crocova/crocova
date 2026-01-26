import { Injectable } from "@nestjs/common"
import { Prisma } from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"

export interface LogPermissionEventInput {
  organizationId: string
  action: string
  targetType: string
  targetId: string
  userId: string
  changes?: Record<string, unknown>
}

@Injectable()
export class PermissionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Delete all user permissions for a member (when removing from organization).
   */
  async deleteAllUserPermissions(organizationId: string, userId: string): Promise<number> {
    const result = await this.prisma.userPermission.updateMany({
      where: {
        organizationId,
        userId,
        deletedAt: null,
      },
      data: { deletedAt: new Date() },
    })

    return result.count
  }

  /**
   * Log a permission change event.
   */
  async logPermissionEvent(input: LogPermissionEventInput): Promise<void> {
    await this.prisma.permissionEvent.create({
      data: {
        organizationId: input.organizationId,
        action: input.action,
        targetType: input.targetType,
        targetId: input.targetId,
        userId: input.userId,
        changes: (input.changes as Prisma.InputJsonValue) ?? Prisma.JsonNull,
      },
    })
  }

  /**
   * Find organization member with role info for building ability.
   */
  async findMembershipForAbility(
    organizationId: string,
    userId: string
  ): Promise<{
    id: string
    role: string
    customRoleId: string | null
    status: string
  } | null> {
    return this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: { organizationId, userId },
        deletedAt: null,
      },
      select: {
        id: true,
        role: true,
        customRoleId: true,
        status: true,
      },
    })
  }

  /**
   * Get permission events for audit trail.
   */
  async getPermissionEvents(
    organizationId: string,
    options?: {
      targetType?: string
      targetId?: string
      limit?: number
      offset?: number
    }
  ): Promise<{
    events: Array<{
      id: string
      action: string
      targetType: string
      targetId: string
      userId: string
      changes: Record<string, unknown> | null
      createdAt: Date
    }>
    total: number
  }> {
    const where = {
      organizationId,
      ...(options?.targetType && { targetType: options.targetType }),
      ...(options?.targetId && { targetId: options.targetId }),
    }

    const [events, total] = await Promise.all([
      this.prisma.permissionEvent.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: options?.limit ?? 50,
        skip: options?.offset ?? 0,
      }),
      this.prisma.permissionEvent.count({ where }),
    ])

    return {
      events: events.map((e) => ({
        id: e.id,
        action: e.action,
        targetType: e.targetType,
        targetId: e.targetId,
        userId: e.userId,
        changes: e.changes as Record<string, unknown> | null,
        createdAt: e.createdAt,
      })),
      total,
    }
  }
}
