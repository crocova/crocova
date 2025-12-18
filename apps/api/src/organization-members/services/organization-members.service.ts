import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common"
import { OrganizationRole } from "@prisma/client"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { OrganizationEventsService } from "../../organizations/services/organization-events.service"
import { OrganizationMemberWithUserDto } from "../dtos/organization-member.dto"
import { OrganizationMembersRepository } from "../repositories/organization-members.repository"

@Injectable()
export class OrganizationMembersService {
  constructor(
    @Inject(getLoggerToken(OrganizationMembersService.name))
    private readonly logger: CrocovaLogger,
    private readonly organizationMembersRepository: OrganizationMembersRepository,
    private readonly organizationEventsService: OrganizationEventsService
  ) {}

  async findAll(organizationId: string): Promise<OrganizationMemberWithUserDto[]> {
    return this.organizationMembersRepository.findAll(organizationId)
  }

  async updateRole(
    organizationId: string,
    targetUserId: string,
    updatedByUserId: string,
    newRole: OrganizationRole
  ): Promise<OrganizationMemberWithUserDto> {
    const member = await this.organizationMembersRepository.findOne(organizationId, targetUserId)

    if (!member) {
      throw new NotFoundException("Member not found")
    }

    // Cannot change owner role unless transferring ownership
    if (member.role === OrganizationRole.OWNER && newRole !== OrganizationRole.OWNER) {
      throw new BadRequestException("Cannot demote owner. Transfer ownership first.")
    }

    // If promoting to owner, demote current owner
    if (newRole === OrganizationRole.OWNER) {
      await this.organizationMembersRepository.demoteAllOwners(organizationId)

      // Update organization owner_id
      await this.organizationMembersRepository.updateOrganizationOwner(organizationId, targetUserId)
    }

    const oldRole = member.role

    const updated = await this.organizationMembersRepository.updateRole(member.id, newRole)

    await this.organizationEventsService.logMemberRoleChanged(
      organizationId,
      updatedByUserId,
      targetUserId,
      oldRole,
      newRole
    )

    this.logger.log("Member role updated", { organizationId, targetUserId, oldRole, newRole })
    return updated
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

    // Clear current_organization_id if this was user's current org
    await this.organizationMembersRepository.clearUserCurrentOrganization(
      targetUserId,
      organizationId
    )

    await this.organizationEventsService.logMemberRemoved(
      organizationId,
      removedByUserId,
      targetUserId,
      { role: member.role }
    )

    this.logger.log("Member removed", { organizationId, targetUserId, role: member.role })
    return { success: true }
  }
}
