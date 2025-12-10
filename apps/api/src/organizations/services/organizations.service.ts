import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common"
import { OrganizationRole } from "@prisma/client"

import { DepartmentsRepository } from "../../departments/repositories/departments.repository"
import { DEFAULT_DEPARTMENTS } from "../../departments/services/departments.service"
import { EmailTemplatesService } from "../../email-templates/services/email-templates.service"
import { S3Service } from "../../s3/services/s3.service"
import { CreateOrganizationDto } from "../dtos/create-organization.dto"
import {
  OrganizationDto,
  OrganizationWithDetailsDto,
  OrganizationWithUserRoleDto,
} from "../dtos/organization.dto"
import { UpdateOrganizationDto } from "../dtos/update-organization.dto"
import { UploadLogoResponseDto } from "../dtos/upload-logo.dto"
import { OrganizationsRepository } from "../repositories/organizations.repository"
import { OrganizationEventsService } from "./organization-events.service"

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly organizationsRepository: OrganizationsRepository,
    private readonly organizationEventsService: OrganizationEventsService,
    private readonly departmentsRepository: DepartmentsRepository,
    private readonly emailTemplatesService: EmailTemplatesService,
    private readonly s3Service: S3Service
  ) {}

  async create(userId: string, data: CreateOrganizationDto): Promise<OrganizationDto> {
    // Generate slug from name
    const baseSlug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")

    // Check if slug exists and make unique
    let slug = baseSlug
    let counter = 1
    while (await this.organizationsRepository.findBySlug(slug)) {
      slug = `${baseSlug}-${counter}`
      counter++
    }

    // Create organization with user as owner
    const organization = await this.organizationsRepository.createWithOwnerMembership({
      name: data.name,
      slug,
      description: data.description,
      website: data.website,
      billingEmail: data.billingEmail,
      ownerId: userId,
      countryId: data.countryId,
      defaultLocale: data.defaultLocale,
    })

    // Log organization created event
    await this.organizationEventsService.logOrgCreated(organization.id, userId, {
      name: organization.name,
    })

    // Seed default departments
    await this.departmentsRepository.createMany(organization.id, DEFAULT_DEPARTMENTS)

    // Seed default email templates
    await this.emailTemplatesService.seedDefaultTemplates(organization.id, userId)

    return organization
  }

  async findAllForUser(userId: string): Promise<OrganizationWithUserRoleDto[]> {
    return this.organizationsRepository.findMembershipsByUserId(userId)
  }

  async findById(id: string): Promise<OrganizationWithDetailsDto> {
    const org = await this.organizationsRepository.findById(id)

    if (!org) {
      throw new NotFoundException("Organization not found")
    }

    return org
  }

  async update(id: string, userId: string, data: UpdateOrganizationDto): Promise<OrganizationDto> {
    // Check user has permission
    await this.requireRole(id, userId, [OrganizationRole.OWNER, OrganizationRole.ADMIN])

    const org = await this.organizationsRepository.update(id, {
      name: data.name,
      description: data.description,
      website: data.website,
      billingEmail: data.billingEmail,
      settings: data.settings as object,
      countryId: data.countryId,
      defaultLocale: data.defaultLocale,
    })

    await this.organizationEventsService.logOrgUpdated(id, userId, Object.keys(data))

    return org
  }

  async delete(id: string, userId: string): Promise<{ success: boolean }> {
    // Only owner can delete
    await this.requireRole(id, userId, [OrganizationRole.OWNER])

    await this.organizationsRepository.softDelete(id)

    await this.organizationEventsService.logOrgDeleted(id, userId)

    return { success: true }
  }

  async switchOrganization(
    userId: string,
    organizationId: string
  ): Promise<{ success: boolean; organizationId: string }> {
    // Verify organization exists and is not deleted
    const org = await this.organizationsRepository.findById(organizationId)
    if (!org) {
      throw new NotFoundException("Organization not found")
    }

    // Verify user is a member
    const membership = await this.organizationsRepository.findMembership(organizationId, userId)

    if (!membership || membership.status !== "ACTIVE") {
      throw new ForbiddenException("You are not a member of this organization")
    }

    await this.organizationsRepository.updateUserCurrentOrganization(userId, organizationId)

    return { success: true, organizationId }
  }

  async getMembership(organizationId: string, userId: string) {
    return this.organizationsRepository.findMembership(organizationId, userId)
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

  async uploadLogo(
    organizationId: string,
    userId: string,
    file: Express.Multer.File
  ): Promise<UploadLogoResponseDto> {
    await this.requireRole(organizationId, userId, [OrganizationRole.OWNER, OrganizationRole.ADMIN])

    const org = await this.organizationsRepository.findById(organizationId)
    if (!org) {
      throw new NotFoundException("Organization not found")
    }

    // Upload new logo first to avoid data loss if upload fails
    const result = await this.s3Service.uploadFile(
      file.buffer,
      `organizations/${organizationId}/logos`,
      file.originalname,
      file.mimetype
    )

    // Delete old logo only after successful upload
    if (org.logo) {
      const oldKey = this.s3Service.extractKeyFromUrl(org.logo)
      if (oldKey) {
        await this.s3Service.deleteFile(oldKey)
      }
    }

    await this.organizationsRepository.update(organizationId, {
      logo: result.url,
    })

    await this.organizationEventsService.logOrgUpdated(organizationId, userId, ["logo"])

    return {
      url: result.url,
      success: true,
    }
  }

  async deleteLogo(organizationId: string, userId: string): Promise<{ success: boolean }> {
    await this.requireRole(organizationId, userId, [OrganizationRole.OWNER, OrganizationRole.ADMIN])

    const org = await this.organizationsRepository.findById(organizationId)
    if (!org) {
      throw new NotFoundException("Organization not found")
    }

    if (org.logo) {
      const key = this.s3Service.extractKeyFromUrl(org.logo)
      if (key) {
        await this.s3Service.deleteFile(key)
      }
    }

    await this.organizationsRepository.update(organizationId, {
      logo: null,
    })

    await this.organizationEventsService.logOrgUpdated(organizationId, userId, ["logo"])

    return { success: true }
  }
}
