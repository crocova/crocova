import { Injectable, BadRequestException } from "@nestjs/common"
import { PrismaService } from "../prisma/prisma.service"
import { AuditService } from "../audit/audit.service"
import { OrganizationRole, OrganizationStatus, UserStatus } from "@prisma/client"
import { randomBytes } from "crypto"

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService
  ) {}

  async getStats() {
    const [totalOrganizations, totalUsers, totalActiveUsers] = await Promise.all([
      this.prisma.organizations.count({
        where: { deleted_at: null },
      }),
      this.prisma.user.count({
        where: { deleted_at: null },
      }),
      this.prisma.user.count({
        where: { deleted_at: null, status: UserStatus.ACTIVE },
      }),
    ])

    return {
      totalOrganizations,
      totalUsers,
      totalActiveUsers,
    }
  }

  async getAllOrganizations() {
    const organizations = await this.prisma.organizations.findMany({
      where: { deleted_at: null },
      include: {
        users_organizations_owner_idTousers: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
        _count: {
          select: { organization_members: true },
        },
      },
      orderBy: { created_at: "desc" },
    })

    return organizations.map((org) => ({
      id: org.id,
      name: org.name,
      slug: org.slug,
      description: org.description,
      status: org.status,
      plan: org.plan,
      memberCount: org._count.organization_members,
      owner: org.users_organizations_owner_idTousers,
      created_at: org.created_at,
    }))
  }

  async createOrganizationWithOwner(
    data: {
      organizationName: string
      ownerEmail: string
      ownerName?: string
    },
    superadminId: string
  ) {
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(data.ownerEmail)) {
      throw new BadRequestException("Invalid email format")
    }

    // Find or create the owner user
    let owner = await this.prisma.user.findUnique({
      where: { email: data.ownerEmail },
    })

    if (!owner) {
      // Create new user with ACTIVE status
      owner = await this.prisma.user.create({
        data: {
          id: randomBytes(12).toString("hex"),
          email: data.ownerEmail,
          name: data.ownerName || null,
          role: "USER",
          status: UserStatus.ACTIVE,
        },
      })
    } else if (owner.status !== UserStatus.ACTIVE) {
      // Activate the user if not already active
      owner = await this.prisma.user.update({
        where: { id: owner.id },
        data: { status: UserStatus.ACTIVE },
      })
    }

    // Generate slug from organization name
    const baseSlug = data.organizationName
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
        name: data.organizationName,
        slug,
        owner_id: owner.id,
        status: OrganizationStatus.ACTIVE,
        settings: {},
      },
    })

    // Add user as owner member
    await this.prisma.organization_members.create({
      data: {
        id: randomBytes(12).toString("hex"),
        organization_id: organization.id,
        user_id: owner.id,
        role: OrganizationRole.OWNER,
        status: "ACTIVE",
        permissions: {},
      },
    })

    // Set as user's current organization if they don't have one
    if (!owner.current_organization_id) {
      await this.prisma.user.update({
        where: { id: owner.id },
        data: { current_organization_id: organization.id },
      })
    }

    // Audit log
    await this.auditService.log({
      action: "ORGANIZATION_CREATED",
      userId: superadminId,
      metadata: {
        organizationId: organization.id,
        name: organization.name,
        ownerEmail: data.ownerEmail,
        createdBySuperadmin: true,
      },
    })

    return {
      organization: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
        status: organization.status,
        created_at: organization.created_at,
      },
      owner: {
        id: owner.id,
        name: owner.name,
        email: owner.email,
      },
    }
  }
}
