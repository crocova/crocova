import { Injectable } from "@nestjs/common"
import { PermissionAction, PermissionResource, Prisma, UserPermission } from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"

export interface CreateUserPermissionInput {
  organizationId: string
  userId: string
  action: PermissionAction
  resource: PermissionResource
  conditions?: Record<string, unknown>
  fields?: string[]
  inverted: boolean
  reason?: string
  grantedById: string
  expiresAt?: Date
}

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
   * Find all user permissions for a member (excluding expired).
   */
  async findUserPermissions(organizationId: string, userId: string): Promise<UserPermission[]> {
    const now = new Date()
    return this.prisma.userPermission.findMany({
      where: {
        organizationId,
        userId,
        deletedAt: null,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      orderBy: [{ resource: "asc" }, { action: "asc" }],
    })
  }

  /**
   * Find a specific user permission.
   */
  async findUserPermission(
    organizationId: string,
    userId: string,
    action: PermissionAction,
    resource: PermissionResource
  ): Promise<UserPermission | null> {
    return this.prisma.userPermission.findFirst({
      where: {
        organizationId,
        userId,
        action,
        resource,
        deletedAt: null,
      },
    })
  }

  /**
   * Create or update a user permission.
   */
  async upsertUserPermission(input: CreateUserPermissionInput): Promise<UserPermission> {
    const existing = await this.findUserPermission(
      input.organizationId,
      input.userId,
      input.action,
      input.resource
    )

    if (existing) {
      return this.prisma.userPermission.update({
        where: { id: existing.id },
        data: {
          conditions: (input.conditions as Prisma.InputJsonValue) ?? Prisma.JsonNull,
          fields: input.fields ?? [],
          inverted: input.inverted,
          reason: input.reason,
          grantedById: input.grantedById,
          expiresAt: input.expiresAt ?? null,
        },
      })
    }

    return this.prisma.userPermission.create({
      data: {
        organizationId: input.organizationId,
        userId: input.userId,
        action: input.action,
        resource: input.resource,
        conditions: (input.conditions as Prisma.InputJsonValue) ?? Prisma.JsonNull,
        fields: input.fields ?? [],
        inverted: input.inverted,
        reason: input.reason,
        grantedById: input.grantedById,
        expiresAt: input.expiresAt ?? null,
      },
    })
  }

  /**
   * Soft delete a user permission.
   */
  async deleteUserPermission(
    organizationId: string,
    userId: string,
    action: PermissionAction,
    resource: PermissionResource
  ): Promise<boolean> {
    const permission = await this.findUserPermission(organizationId, userId, action, resource)

    if (!permission) {
      return false
    }

    await this.prisma.userPermission.update({
      where: { id: permission.id },
      data: { deletedAt: new Date() },
    })

    return true
  }

  /**
   * Delete all user permissions for a member (when removing from organization).
   */
  // eslint-disable-next-line crocova/no-unused-repository-methods -- Reserved for member removal flow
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
   * Find organization member for permission verification.
   */
  async findMemberByOrgAndUser(
    organizationId: string,
    userId: string
  ): Promise<{ id: string } | null> {
    return this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: { organizationId, userId },
        deletedAt: null,
      },
      select: {
        id: true,
      },
    })
  }

  /**
   * Get all custom roles with permissions for the permission matrix.
   */
  async findRolesWithPermissions(organizationId: string): Promise<
    Array<{
      id: string
      name: string
      isSystem: boolean
      permissions: Array<{
        resource: PermissionResource
        action: PermissionAction
        inverted: boolean
        conditions: unknown
      }>
    }>
  > {
    const roles = await this.prisma.customRole.findMany({
      where: {
        organizationId,
        deletedAt: null,
      },
      include: {
        permissions: true,
      },
      orderBy: [{ isSystem: "desc" }, { name: "asc" }],
    })

    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      isSystem: role.isSystem,
      permissions: role.permissions.map((p) => ({
        resource: p.resource,
        action: p.action,
        inverted: p.inverted,
        conditions: p.conditions,
      })),
    }))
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
