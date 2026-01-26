import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common"

import { PermissionsService } from "../../permissions/services/permissions.service"
import { PermissionAction, PermissionResource } from "../../permissions/types/permission.types"
import { S3Service } from "../../s3/services/s3.service"
import {
  OrganizationDto,
  OrganizationWithDetailsDto,
  OrganizationWithUserRoleDto,
} from "../dtos/organization.dto"
import { UpdateOrganizationDto } from "../dtos/update-organization.dto"
import { UpdateReminderSettingsDto } from "../dtos/update-reminder-settings.dto"
import { UploadLogoResponseDto } from "../dtos/upload-logo.dto"
import { OrganizationsRepository } from "../repositories/organizations.repository"
import {
  DEFAULT_REMINDER_SETTINGS,
  OrganizationSettingsDto,
  ReminderSettingsDto,
} from "../types/organization-settings.types"
import { OrganizationEventsService } from "./organization-events.service"

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly organizationsRepository: OrganizationsRepository,
    private readonly organizationEventsService: OrganizationEventsService,
    private readonly s3Service: S3Service,
    private readonly permissionsService: PermissionsService
  ) {}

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
    // Check user has permission to manage organization settings
    await this.permissionsService.requirePermission(
      id,
      userId,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_SETTINGS
    )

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
    await this.requireOwner(id, userId)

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

  async requireOwner(organizationId: string, userId: string): Promise<void> {
    const org = await this.organizationsRepository.findById(organizationId)
    if (!org) {
      throw new NotFoundException("Organization not found")
    }
    if (org.ownerId !== userId) {
      throw new ForbiddenException("Only the organization owner can perform this action")
    }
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
    await this.permissionsService.requirePermission(
      organizationId,
      userId,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_SETTINGS
    )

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
    await this.permissionsService.requirePermission(
      organizationId,
      userId,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_SETTINGS
    )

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

  /**
   * Get reminder settings for an organization
   * Returns default settings if none are configured
   */
  async getReminderSettings(organizationId: string): Promise<ReminderSettingsDto> {
    const org = await this.organizationsRepository.findById(organizationId)

    if (!org) {
      throw new NotFoundException("Organization not found")
    }

    const settings = org.settings as OrganizationSettingsDto | null

    // Return organization settings or defaults
    if (settings?.reminders) {
      return settings.reminders
    }

    return DEFAULT_REMINDER_SETTINGS
  }

  /**
   * Update reminder settings for an organization
   */
  async updateReminderSettings(
    organizationId: string,
    userId: string,
    dto: UpdateReminderSettingsDto
  ): Promise<ReminderSettingsDto> {
    // Only users with MANAGE ORGANIZATION_SETTINGS permission can update reminder settings
    await this.permissionsService.requirePermission(
      organizationId,
      userId,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_SETTINGS
    )

    const org = await this.organizationsRepository.findById(organizationId)

    if (!org) {
      throw new NotFoundException("Organization not found")
    }

    // Merge new reminder settings with existing organization settings
    const existingSettings = (org.settings as OrganizationSettingsDto) || {}
    const newSettings: OrganizationSettingsDto = {
      ...existingSettings,
      reminders: {
        enabled: dto.enabled,
        reminders: dto.reminders,
        recipients: dto.recipients,
        quietHours: dto.quietHours,
      },
    }

    await this.organizationsRepository.update(organizationId, {
      settings: newSettings,
    })

    await this.organizationEventsService.logOrgUpdated(organizationId, userId, ["reminderSettings"])

    return newSettings.reminders!
  }
}
