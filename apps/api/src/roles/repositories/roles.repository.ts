import { Injectable } from "@nestjs/common"
import {
  CustomRole,
  PermissionAction,
  PermissionResource,
  Prisma,
  RolePermission,
} from "@prisma/client"

import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { PrismaService } from "../../prisma/prisma.service"
import { RoleQueryDto } from "../dtos/role-query.dto"
import { RoleWithMemberCountDto } from "../dtos/role.dto"

export interface CreateRoleInput {
  organizationId: string
  name: string
  description?: string
  isSystem?: boolean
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
   * Find all roles for an organization with pagination, search, and sorting.
   */
  async findAll(
    organizationId: string,
    query: RoleQueryDto
  ): Promise<PaginatedResponseDto<RoleWithMemberCountDto>> {
    const { page = 1, limit = 20, search, sortBy = "createdAt", sortOrder = "desc" } = query

    const where: Prisma.CustomRoleWhereInput = {
      organizationId,
      deletedAt: null,
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { description: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    }

    // Get unfiltered total for empty state detection
    const unfilteredTotal = search
      ? await this.prisma.customRole.count({
          where: { organizationId, deletedAt: null },
        })
      : undefined

    // Build orderBy based on sortBy - memberCount requires special handling
    let orderBy:
      | Prisma.CustomRoleOrderByWithRelationInput
      | Prisma.CustomRoleOrderByWithRelationInput[]
    if (sortBy === "memberCount") {
      orderBy = { members: { _count: sortOrder } }
    } else {
      orderBy = { [sortBy]: sortOrder }
    }

    const [roles, total] = await Promise.all([
      this.prisma.customRole.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
        include: { _count: { select: { members: true } } },
      }),
      this.prisma.customRole.count({ where }),
    ])

    const data = roles.map((role) => ({
      id: role.id,
      organizationId: role.organizationId,
      name: role.name,
      description: role.description,
      isSystem: role.isSystem,
      color: role.color,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
      memberCount: role._count.members,
    }))

    return PaginatedResponseDto.create(data, total, page, limit, unfilteredTotal)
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
   * Create a role with permissions in a transaction.
   */
  async createWithPermissions(
    input: CreateRoleInput,
    permissions: CreateRolePermissionInput[]
  ): Promise<RoleWithPermissions> {
    return this.prisma.$transaction(async (tx) => {
      const role = await tx.customRole.create({
        data: {
          organizationId: input.organizationId,
          name: input.name,
          description: input.description,
          isSystem: input.isSystem ?? false,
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
    data: Partial<Pick<CustomRole, "name" | "description" | "color">>
  ): Promise<CustomRole> {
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
   * Get all roles for dropdown selection (invitation flow).
   * Returns minimal data: id, name, description, color
   */
  async findSelectableRoles(
    organizationId: string
  ): Promise<
    Array<{ id: string; name: string; description: string | null; color: string | null }>
  > {
    const roles = await this.prisma.customRole.findMany({
      where: {
        organizationId,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        description: true,
        color: true,
      },
      orderBy: [
        { isSystem: "desc" }, // System roles first
        { name: "asc" },
      ],
    })

    return roles
  }
}
