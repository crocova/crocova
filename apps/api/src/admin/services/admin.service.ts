import { BadRequestException, Inject, Injectable } from "@nestjs/common"
import { UserStatus } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { OrganizationEventsService } from "../../organizations/services/organization-events.service"
import { RolesService } from "../../roles/services/roles.service"
import {
  AdminOrganizationDto,
  AdminStatsDto,
  CreateOrganizationWithOwnerResponseDto,
} from "../dtos"
import { AdminRepository } from "../repositories/admin.repository"

@Injectable()
export class AdminService {
  constructor(
    @Inject(getLoggerToken(AdminService.name))
    private readonly logger: CrocovaLogger,
    private readonly adminRepository: AdminRepository,
    private readonly organizationEventsService: OrganizationEventsService,
    private readonly rolesService: RolesService
  ) {}

  // Helper to redact email for logging
  private redactEmail(email: string): string {
    const [local, domain] = email.split("@")
    if (!domain) return "***"
    return `${local[0] || ""}***@${domain}`
  }

  async getStats(): Promise<AdminStatsDto> {
    const [totalOrganizations, totalUsers, totalActiveUsers] = await Promise.all([
      this.adminRepository.countOrganizations(),
      this.adminRepository.countUsers(),
      this.adminRepository.countActiveUsers(),
    ])

    return {
      totalOrganizations,
      totalUsers,
      totalActiveUsers,
    }
  }

  async getAllOrganizations(): Promise<AdminOrganizationDto[]> {
    return this.adminRepository.findAllOrganizations()
  }

  async createOrganizationWithOwner(
    data: {
      organizationName: string
      ownerEmail: string
      ownerName?: string
      countryId: string
      defaultLocale: string
    },
    superadminId: string
  ): Promise<CreateOrganizationWithOwnerResponseDto> {
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(data.ownerEmail)) {
      throw new BadRequestException("Invalid email format")
    }

    // Find or create the owner user
    let owner = await this.adminRepository.findUserByEmail(data.ownerEmail)

    if (!owner) {
      // Create new user with ACTIVE status
      owner = await this.adminRepository.createUser({
        email: data.ownerEmail,
        name: data.ownerName,
      })
    } else if (owner.status !== UserStatus.ACTIVE) {
      // Activate the user if not already active
      owner = await this.adminRepository.activateUser(owner.id)
    }

    // Generate slug from organization name
    const baseSlug = data.organizationName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")

    // Check if slug exists and make unique
    let slug = baseSlug
    let counter = 1
    while (await this.adminRepository.findOrgBySlug(slug)) {
      slug = `${baseSlug}-${counter}`
      counter++
    }

    // Create organization with user as owner
    const organization = await this.adminRepository.createOrganization({
      name: data.organizationName,
      slug,
      ownerId: owner.id,
      countryId: data.countryId,
      defaultLocale: data.defaultLocale,
    })

    // Add user as owner member
    const ownerMembership = await this.adminRepository.createOwnerMembership(
      organization.id,
      owner.id
    )

    // Seed default system roles for the organization
    try {
      await this.rolesService.seedSystemRoles(organization.id)

      // Assign the Admin system role to the owner
      const adminRole = await this.rolesService.findSystemRoleByName(organization.id, "Admin")
      if (adminRole) {
        await this.adminRepository.updateMembershipCustomRole(ownerMembership.id, adminRole.id)
      }
    } catch (error) {
      this.logger.error("Failed to seed system roles for organization", {
        organizationId: organization.id,
        error: error instanceof Error ? error.message : String(error),
      })
    }

    // Set as user's current organization if they don't have one
    if (!owner.currentOrganizationId) {
      await this.adminRepository.setUserCurrentOrg(owner.id, organization.id)
    }

    // Log organization created event
    await this.organizationEventsService.logOrgCreated(organization.id, superadminId, {
      name: organization.name,
      ownerEmail: data.ownerEmail,
      createdBySuperadmin: true,
    })

    this.logger.log("Organization created by superadmin", {
      organizationId: organization.id,
      organizationName: organization.name,
      ownerEmail: this.redactEmail(data.ownerEmail),
    })
    return {
      organization: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
        status: organization.status,
        createdAt: organization.createdAt,
      },
      owner: {
        id: owner.id,
        name: owner.name,
        email: owner.email,
      },
    }
  }
}
