import { Injectable } from "@nestjs/common"
import {
  CustomRole,
  PermissionAction,
  PermissionResource,
  Prisma,
  RolePermission,
} from "@prisma/client"

import { PrismaService } from "../../prisma/prisma.service"
import { RoleWithMemberCountDto } from "../dtos/role.dto"

export interface CreateRoleInput {
  organizationId: string
  name: string
  description?: string
  isSystem?: boolean
  isDefault?: boolean
  color?: string
}

export interface CreateRolePermissionInput {
  action: PermissionAction
  resource: PermissionResource
  conditions?: Record<string, unknown>
  fields?: string[]
  inverted?: boolean
}

export type RoleWithPermissions = CustomRole & {
  permissions: RolePermission[]
}

@Injectable()
export class RolesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Find all roles for an organization.
   */
  async findAll(organizationId: string): Promise<RoleWithMemberCountDto[]> {
    const roles = await this.prisma.customRole.findMany({
      where: {
        organizationId,
        deletedAt: null,
      },
      include: {
        _count: {
          select: { members: true },
        },
      },
      orderBy: [{ isSystem: "desc" }, { name: "asc" }],
    })

    return roles.map((role) => ({
      id: role.id,
      organizationId: role.organizationId,
      name: role.name,
      description: role.description,
      isSystem: role.isSystem,
      isDefault: role.isDefault,
      color: role.color,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
      memberCount: role._count.members,
    }))
  }

  /**
   * Find a role by ID with permissions.
   */
  async findById(id: string): Promise<RoleWithPermissions | null> {
    return this.prisma.customRole.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        permissions: true,
      },
    })
  }

  /**
   * Find a role by name within an organization.
   */
  async findByName(organizationId: string, name: string): Promise<CustomRole | null> {
    return this.prisma.customRole.findFirst({
      where: {
        organizationId,
        name,
        deletedAt: null,
      },
    })
  }

  /**
   * Find the default role for an organization.
   */
  // eslint-disable-next-line crocova/no-unused-repository-methods -- Reserved for role auto-assignment
  async findDefaultRole(organizationId: string): Promise<CustomRole | null> {
    return this.prisma.customRole.findFirst({
      where: {
        organizationId,
        isDefault: true,
        deletedAt: null,
      },
    })
  }

  /**
   * Create a new role.
   */
  // eslint-disable-next-line crocova/no-unused-repository-methods -- Reserved for simple role creation
  async create(input: CreateRoleInput): Promise<CustomRole> {
    return this.prisma.customRole.create({
      data: {
        organizationId: input.organizationId,
        name: input.name,
        description: input.description,
        isSystem: input.isSystem ?? false,
        isDefault: input.isDefault ?? false,
        color: input.color,
      },
    })
  }

  /**
   * Create a role with permissions in a transaction.
   */
  async createWithPermissions(
    input: CreateRoleInput,
    permissions: CreateRolePermissionInput[]
  ): Promise<RoleWithPermissions> {
    return this.prisma.$transaction(async (tx) => {
      // If setting as default, unset other default roles
      if (input.isDefault) {
        await tx.customRole.updateMany({
          where: {
            organizationId: input.organizationId,
            isDefault: true,
            deletedAt: null,
          },
          data: { isDefault: false },
        })
      }

      const role = await tx.customRole.create({
        data: {
          organizationId: input.organizationId,
          name: input.name,
          description: input.description,
          isSystem: input.isSystem ?? false,
          isDefault: input.isDefault ?? false,
          color: input.color,
        },
      })

      const createdPermissions: RolePermission[] = []
      for (const perm of permissions) {
        const permission = await tx.rolePermission.create({
          data: {
            roleId: role.id,
            action: perm.action,
            resource: perm.resource,
            conditions: (perm.conditions as Prisma.InputJsonValue) ?? Prisma.JsonNull,
            fields: perm.fields ?? [],
            inverted: perm.inverted ?? false,
          },
        })
        createdPermissions.push(permission)
      }

      return {
        ...role,
        permissions: createdPermissions,
      }
    })
  }

  /**
   * Update a role.
   */
  async update(
    id: string,
    data: Partial<Pick<CustomRole, "name" | "description" | "isDefault" | "color">>
  ): Promise<CustomRole> {
    // If setting as default, need to unset other defaults first
    if (data.isDefault) {
      const role = await this.findById(id)
      if (role) {
        await this.prisma.customRole.updateMany({
          where: {
            organizationId: role.organizationId,
            isDefault: true,
            deletedAt: null,
            id: { not: id },
          },
          data: { isDefault: false },
        })
      }
    }

    return this.prisma.customRole.update({
      where: { id },
      data,
    })
  }

  /**
   * Soft delete a role.
   */
  async delete(id: string): Promise<CustomRole> {
    return this.prisma.customRole.update({
      where: { id },
      data: { deletedAt: new Date() },
    })
  }

  /**
   * Get role permissions.
   */
  // eslint-disable-next-line crocova/no-unused-repository-methods -- Reserved for role permission queries
  async getPermissions(roleId: string): Promise<RolePermission[]> {
    return this.prisma.rolePermission.findMany({
      where: { roleId },
      orderBy: [{ resource: "asc" }, { action: "asc" }],
    })
  }

  /**
   * Replace all permissions for a role.
   */
  async replacePermissions(
    roleId: string,
    permissions: CreateRolePermissionInput[]
  ): Promise<RolePermission[]> {
    return this.prisma.$transaction(async (tx) => {
      // Delete existing permissions (RolePermission doesn't have soft delete)
      await tx.rolePermission.deleteMany({
        where: { roleId },
      })

      // Create new permissions
      const createdPermissions: RolePermission[] = []
      for (const perm of permissions) {
        const permission = await tx.rolePermission.create({
          data: {
            roleId,
            action: perm.action,
            resource: perm.resource,
            conditions: (perm.conditions as Prisma.InputJsonValue) ?? Prisma.JsonNull,
            fields: perm.fields ?? [],
            inverted: perm.inverted ?? false,
          },
        })
        createdPermissions.push(permission)
      }

      return createdPermissions
    })
  }

  /**
   * Add a single permission to a role.
   */
  // eslint-disable-next-line crocova/no-unused-repository-methods -- Reserved for incremental permission updates
  async addPermission(
    roleId: string,
    permission: CreateRolePermissionInput
  ): Promise<RolePermission> {
    return this.prisma.rolePermission.upsert({
      where: {
        roleId_action_resource: {
          roleId,
          action: permission.action,
          resource: permission.resource,
        },
      },
      update: {
        conditions: (permission.conditions as Prisma.InputJsonValue) ?? Prisma.JsonNull,
        fields: permission.fields ?? [],
        inverted: permission.inverted ?? false,
      },
      create: {
        roleId,
        action: permission.action,
        resource: permission.resource,
        conditions: (permission.conditions as Prisma.InputJsonValue) ?? Prisma.JsonNull,
        fields: permission.fields ?? [],
        inverted: permission.inverted ?? false,
      },
    })
  }

  /**
   * Remove a single permission from a role.
   */
  // eslint-disable-next-line crocova/no-unused-repository-methods -- Reserved for incremental permission updates
  async removePermission(
    roleId: string,
    action: PermissionAction,
    resource: PermissionResource
  ): Promise<boolean> {
    // RolePermission doesn't have soft delete - it's a child entity of CustomRole
    // eslint-disable-next-line crocova/no-hard-deletes
    const result = await this.prisma.rolePermission.deleteMany({
      where: {
        roleId,
        action,
        resource,
      },
    })
    return result.count > 0
  }

  /**
   * Count members assigned to a role.
   */
  async countMembers(roleId: string): Promise<number> {
    return this.prisma.organizationMember.count({
      where: {
        customRoleId: roleId,
        deletedAt: null,
      },
    })
  }

  /**
   * Assign a role to a member.
   */
  async assignToMember(memberId: string, roleId: string | null): Promise<void> {
    await this.prisma.organizationMember.update({
      where: { id: memberId },
      data: { customRoleId: roleId },
    })
  }

  /**
   * Find a member by organization and user ID.
   */
  async findMemberByOrgAndUser(
    organizationId: string,
    userId: string
  ): Promise<{ id: string; customRoleId: string | null } | null> {
    return this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: { organizationId, userId },
      },
      select: {
        id: true,
        customRoleId: true,
      },
    })
  }

  /**
   * Find all members assigned to a specific role with user info.
   */
  async findMembersByRoleId(roleId: string): Promise<
    Array<{
      id: string
      userId: string
      role: string
      user: { id: string; email: string; name: string | null; image: string | null }
    }>
  > {
    const members = await this.prisma.organizationMember.findMany({
      where: {
        customRoleId: roleId,
        deletedAt: null,
      },
      select: {
        id: true,
        userId: true,
        role: true,
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
          },
        },
      },
    })

    return members.map((m) => ({
      id: m.id,
      userId: m.userId,
      role: m.role,
      user: m.user,
    }))
  }
}
