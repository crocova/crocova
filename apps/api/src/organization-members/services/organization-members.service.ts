import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common"
import { OrganizationRole } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { OrganizationEventsService } from "../../organizations/services/organization-events.service"
import { PermissionsRepository } from "../../permissions/repositories/permissions.repository"
import { OrganizationMemberWithUserDto } from "../dtos/organization-member.dto"
import { OrganizationMembersRepository } from "../repositories/organization-members.repository"

@Injectable()
export class OrganizationMembersService {
  constructor(
    @Inject(getLoggerToken(OrganizationMembersService.name))
    private readonly logger: CrocovaLogger,
    private readonly organizationMembersRepository: OrganizationMembersRepository,
    private readonly organizationEventsService: OrganizationEventsService,
    private readonly permissionsRepository: PermissionsRepository
  ) {}

  async findAll(organizationId: string): Promise<OrganizationMemberWithUserDto[]> {
    return this.organizationMembersRepository.findAll(organizationId)
  }

  async updateRole(
    organizationId: string,
    targetUserId: string,
    updatedByUserId: string,
    customRoleId: string
  ): Promise<OrganizationMemberWithUserDto> {
    const member = await this.organizationMembersRepository.findOne(organizationId, targetUserId)

    if (!member) {
      throw new NotFoundException("Member not found")
    }

    // Cannot change owner role
    if (member.role === OrganizationRole.OWNER) {
      throw new BadRequestException("Cannot change owner role. Transfer ownership first.")
    }

    // Validate that the custom role exists and belongs to this organization
    const customRole = await this.organizationMembersRepository.findCustomRoleById(
      customRoleId,
      organizationId
    )

    if (!customRole) {
      throw new NotFoundException("Role not found")
    }

    const oldRoleName = member.customRole?.name || member.role
    const updated = await this.organizationMembersRepository.updateCustomRole(
      member.id,
      customRoleId
    )

    await this.organizationEventsService.logMemberRoleChanged(
      organizationId,
      updatedByUserId,
      targetUserId,
      oldRoleName as OrganizationRole,
      customRole.name as OrganizationRole
    )

    this.logger.log("Member role updated", {
      organizationId,
      targetUserId,
      oldRole: oldRoleName,
      newRole: customRole.name,
    })
    return updated
  }

  async transferOwnership(
    organizationId: string,
    currentOwnerId: string,
    newOwnerId: string
  ): Promise<{ success: boolean }> {
    // Verify the requestor is the current owner
    const currentOwner = await this.organizationMembersRepository.findOne(
      organizationId,
      currentOwnerId
    )
    if (!currentOwner || currentOwner.role !== OrganizationRole.OWNER) {
      throw new BadRequestException("Only the current owner can transfer ownership")
    }

    // Cannot transfer to self
    if (currentOwnerId === newOwnerId) {
      throw new BadRequestException("Cannot transfer ownership to yourself")
    }

    // Verify the target is a member
    const targetMember = await this.organizationMembersRepository.findOne(
      organizationId,
      newOwnerId
    )
    if (!targetMember) {
      throw new NotFoundException("Target member not found")
    }

    // Demote all current owners to ADMIN
    await this.organizationMembersRepository.demoteAllOwners(organizationId)

    // Promote the new owner
    await this.organizationMembersRepository.promoteToOwner(organizationId, newOwnerId)

    // Update the organization's owner reference
    await this.organizationMembersRepository.updateOrganizationOwner(organizationId, newOwnerId)

    this.logger.log("Ownership transferred", {
      organizationId,
      fromUserId: currentOwnerId,
      toUserId: newOwnerId,
    })

    return { success: true }
  }

  async removeMember(
    organizationId: string,
    targetUserId: string,
    removedByUserId: string
  ): Promise<{ success: boolean }> {
    const member = await this.organizationMembersRepository.findOne(organizationId, targetUserId)

    if (!member) {
      throw new NotFoundException("Member not found")
    }

    // Cannot remove owner
    if (member.role === OrganizationRole.OWNER) {
      throw new BadRequestException("Cannot remove organization owner")
    }

    // Soft delete
    await this.organizationMembersRepository.softDelete(member.id)

    // Clean up user-level permission overrides
    await this.permissionsRepository.deleteAllUserPermissions(organizationId, targetUserId)

    // Clear current_organization_id if this was user's current org
    await this.organizationMembersRepository.clearUserCurrentOrganization(
      targetUserId,
      organizationId
    )

    await this.organizationEventsService.logMemberRemoved(
      organizationId,
      removedByUserId,
      targetUserId,
      { role: member.customRole?.name || member.role }
    )

    this.logger.log("Member removed", {
      organizationId,
      targetUserId,
      role: member.customRole?.name || member.role,
    })
    return { success: true }
  }
}
