import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common"
import { OrganizationRole } from "@prisma/client"

import { OrganizationEventsService } from "../../organizations/services/organization-events.service"
import { AddMemberDto } from "../dtos/add-member.dto"
import { OrganizationMemberWithUserDto } from "../dtos/organization-member.dto"
import { OrganizationMembersRepository } from "../repositories/organization-members.repository"

@Injectable()
export class OrganizationMembersService {
  constructor(
    private readonly organizationMembersRepository: OrganizationMembersRepository,
    private readonly organizationEventsService: OrganizationEventsService
  ) {}

  async findAll(organizationId: string): Promise<OrganizationMemberWithUserDto[]> {
    return this.organizationMembersRepository.findAll(organizationId)
  }

  async findOne(organizationId: string, userId: string): Promise<OrganizationMemberWithUserDto> {
    const member = await this.organizationMembersRepository.findOne(organizationId, userId)

    if (!member) {
      throw new NotFoundException("Member not found")
    }

    return member
  }

  async addMember(
    organizationId: string,
    addedByUserId: string,
    data: AddMemberDto
  ): Promise<OrganizationMemberWithUserDto> {
    // Check if user is already a member
    const existing = await this.organizationMembersRepository.findOne(organizationId, data.userId)

    if (existing) {
      throw new BadRequestException("User is already a member of this organization")
    }

    // Check that user exists
    const user = await this.organizationMembersRepository.findUserById(data.userId)

    if (!user) {
      throw new NotFoundException("User not found")
    }

    const member = await this.organizationMembersRepository.create({
      organizationId,
      userId: data.userId,
      role: data.role || OrganizationRole.MEMBER,
      invitedBy: addedByUserId,
    })

    await this.organizationEventsService.logMemberAdded(
      organizationId,
      addedByUserId,
      data.userId,
      data.role || OrganizationRole.MEMBER
    )

    return member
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

    return { success: true }
  }

  async leaveOrganization(organizationId: string, userId: string): Promise<{ success: boolean }> {
    const member = await this.organizationMembersRepository.findOne(organizationId, userId)

    if (!member) {
      throw new NotFoundException("You are not a member of this organization")
    }

    // Owner cannot leave
    if (member.role === OrganizationRole.OWNER) {
      throw new BadRequestException("Owner cannot leave. Transfer ownership first.")
    }

    await this.organizationMembersRepository.softDelete(member.id)

    // Clear current_organization_id
    await this.organizationMembersRepository.clearUserCurrentOrg(userId)

    return { success: true }
  }
}
