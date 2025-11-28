import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { AuditService } from "../audit/audit.service"
import { OrganizationRole, OrganizationStatus } from "@prisma/client"
import { randomBytes } from "crypto"

@Injectable()
export class OrganizationsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService
  ) {}

  async create(
    userId: string,
    data: {
      name: string
      description?: string
      website?: string
      billingEmail?: string
    }
  ) {
    // Generate slug from name
    const baseSlug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")

    // Check if slug exists and make unique
    let slug = baseSlug
    let counter = 1
    while (await this.prisma.organizations.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`
      counter++
    }

    // Create organization with user as owner
    const organization = await this.prisma.organizations.create({
      data: {
        id: randomBytes(12).toString("hex"),
        name: data.name,
        slug,
        description: data.description,
        website: data.website,
        billingEmail: data.billingEmail,
        owner_id: userId,
        status: OrganizationStatus.ACTIVE,
        settings: {},
      },
    })

    // Add user as owner member
    await this.prisma.organization_members.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organization_id: organization.id,
        user_id: userId,
        role: OrganizationRole.OWNER,
        status: "ACTIVE",
        permissions: {},
      },
    })

    // Set as user's current organization
    await this.prisma.user.update({
      where: { id: userId },
      data: { current_organization_id: organization.id },
    })

    // Audit log
    await this.auditService.log({
      action: "ORGANIZATION_CREATED",
      userId,
      metadata: { organizationId: organization.id, name: organization.name },
    })

    return organization
  }

  async findAllForUser(userId: string) {
    const memberships = await this.prisma.organization_members.findMany({
      where: {
        user_id: userId,
        deleted_at: null,
        status: "ACTIVE",
      },
      include: {
        organizations: {
          include: {
            _count: {
              select: { organization_members: true },
            },
          },
        },
      },
    })

    return memberships.map((m) => ({
      ...m.organizations,
      memberCount: m.organizations._count.organization_members,
      userRole: m.role,
    }))
  }

  async findById(id: string) {
    const org = await this.prisma.organizations.findUnique({
      where: { id, deleted_at: null },
      include: {
        _count: {
          select: {
            organization_members: true,
            teams: true,
          },
        },
        users_organizations_owner_idTousers: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })

    if (!org) {
      throw new NotFoundException("Organization not found")
    }

    return {
      ...org,
      memberCount: org._count.organization_members,
      teamCount: org._count.teams,
      owner: org.users_organizations_owner_idTousers,
    }
  }

  async update(
    id: string,
    userId: string,
    data: {
      name?: string
      description?: string
      website?: string
      billingEmail?: string
      settings?: Record<string, unknown>
    }
  ) {
    // Check user has permission
    await this.requireRole(id, userId, [OrganizationRole.OWNER, OrganizationRole.ADMIN])

    const org = await this.prisma.organizations.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        website: data.website,
        billingEmail: data.billingEmail,
        settings: data.settings as object,
      },
    })

    await this.auditService.log({
      action: "ORGANIZATION_UPDATED",
      userId,
      metadata: { organizationId: id, changes: Object.keys(data) },
    })

    return org
  }

  async delete(id: string, userId: string) {
    // Only owner can delete
    await this.requireRole(id, userId, [OrganizationRole.OWNER])

    // Soft delete
    await this.prisma.organizations.update({
      where: { id },
      data: { deleted_at: new Date(), status: OrganizationStatus.ARCHIVED },
    })

    // Clear current_organization_id for users in this org
    await this.prisma.user.updateMany({
      where: { current_organization_id: id },
      data: { current_organization_id: null },
    })

    await this.auditService.log({
      action: "ORGANIZATION_DELETED",
      userId,
      metadata: { organizationId: id },
    })

    return { success: true }
  }

  async switchOrganization(userId: string, organizationId: string) {
    // Verify user is a member
    const membership = await this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: organizationId,
          user_id: userId,
        },
      },
    })

    if (!membership || membership.status !== "ACTIVE") {
      throw new ForbiddenException("You are not a member of this organization")
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { current_organization_id: organizationId },
    })

    return { success: true, organizationId }
  }

  async getMembership(organizationId: string, userId: string) {
    return this.prisma.organization_members.findUnique({
      where: {
        organization_id_user_id: {
          organization_id: organizationId,
          user_id: userId,
        },
      },
    })
  }

  async requireRole(organizationId: string, userId: string, roles: OrganizationRole[]) {
    const membership = await this.getMembership(organizationId, userId)

    if (!membership || membership.status !== "ACTIVE") {
      throw new ForbiddenException("You are not a member of this organization")
    }

    if (!roles.includes(membership.role)) {
      throw new ForbiddenException("You do not have permission to perform this action")
    }

    return membership
  }

  async isMember(organizationId: string, userId: string): Promise<boolean> {
    const membership = await this.getMembership(organizationId, userId)
    return !!membership && membership.status === "ACTIVE"
  }
}
