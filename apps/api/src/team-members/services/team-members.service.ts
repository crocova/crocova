import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common"
import { TeamRole } from "@prisma/client"

import { SuccessResponseDto } from "../../common/dtos"
import { OrganizationEventsService } from "../../organizations/services/organization-events.service"
import { TeamMemberWithUserDto } from "../dtos"
import { TeamMembersRepository } from "../repositories/team-members.repository"

@Injectable()
export class TeamMembersService {
  constructor(
    private teamMembersRepository: TeamMembersRepository,
    private organizationEventsService: OrganizationEventsService
  ) {}

  async findAll(teamId: string): Promise<TeamMemberWithUserDto[]> {
    return this.teamMembersRepository.findAll(teamId)
  }

  async addMember(
    teamId: string,
    addedByUserId: string,
    data: {
      userId: string
      role?: TeamRole
    }
  ): Promise<TeamMemberWithUserDto> {
    // Get team to verify organization
    const team = await this.teamMembersRepository.findTeam(teamId)

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    // Verify user is an org member
    const orgMembership = await this.teamMembersRepository.findOrgMembership(
      team.organization_id,
      data.userId
    )

    if (!orgMembership || orgMembership.deleted_at) {
      throw new BadRequestException("User must be an organization member to join a team")
    }

    // Check if already a team member
    const existing = await this.teamMembersRepository.findOne(teamId, data.userId)

    if (existing && !existing.deleted_at) {
      throw new BadRequestException("User is already a member of this team")
    }

    // If previously deleted, restore membership
    if (existing && existing.deleted_at) {
      const restored = await this.teamMembersRepository.restore(
        existing.id,
        data.role || TeamRole.MEMBER
      )

      await this.organizationEventsService.logTeamMemberAdded(
        team.organization_id,
        addedByUserId,
        teamId,
        data.userId,
        data.role || TeamRole.MEMBER
      )

      return restored
    }

    const member = await this.teamMembersRepository.create({
      teamId,
      userId: data.userId,
      role: data.role || TeamRole.MEMBER,
    })

    await this.organizationEventsService.logTeamMemberAdded(
      team.organization_id,
      addedByUserId,
      teamId,
      data.userId,
      data.role || TeamRole.MEMBER
    )

    return member
  }

  async updateRole(
    teamId: string,
    targetUserId: string,
    updatedByUserId: string,
    newRole: TeamRole
  ): Promise<TeamMemberWithUserDto> {
    const team = await this.teamMembersRepository.findTeam(teamId)

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    const member = await this.teamMembersRepository.findOne(teamId, targetUserId)

    if (!member || member.deleted_at) {
      throw new NotFoundException("Team member not found")
    }

    // If promoting to lead, ensure there's only one lead
    if (newRole === TeamRole.LEAD) {
      await this.teamMembersRepository.demoteAllLeads(teamId)
    }

    const oldRole = member.role

    const updated = await this.teamMembersRepository.updateRole(member.id, newRole)

    await this.organizationEventsService.logTeamMemberRoleChanged(
      team.organization_id,
      updatedByUserId,
      teamId,
      targetUserId,
      oldRole,
      newRole
    )

    return updated
  }

  async removeMember(
    teamId: string,
    targetUserId: string,
    removedByUserId: string
  ): Promise<SuccessResponseDto> {
    const team = await this.teamMembersRepository.findTeam(teamId)

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    const member = await this.teamMembersRepository.findOne(teamId, targetUserId)

    if (!member || member.deleted_at) {
      throw new NotFoundException("Team member not found")
    }

    // If removing the lead, there should be another lead or the team is empty
    if (member.role === TeamRole.LEAD) {
      const otherMembersCount = await this.teamMembersRepository.countOtherMembers(
        teamId,
        targetUserId
      )

      if (otherMembersCount > 0) {
        // Promote the oldest member to lead
        const oldestMember = await this.teamMembersRepository.findOldestMember(teamId, targetUserId)

        if (oldestMember) {
          await this.teamMembersRepository.promoteToLead(oldestMember.id)
        }
      }
    }

    // Soft delete
    await this.teamMembersRepository.softDelete(member.id)

    await this.organizationEventsService.logTeamMemberRemoved(
      team.organization_id,
      removedByUserId,
      teamId,
      targetUserId,
      { role: member.role }
    )

    return { success: true }
  }

  async isTeamMember(teamId: string, userId: string): Promise<boolean> {
    const member = await this.teamMembersRepository.findOne(teamId, userId)
    return !!member && !member.deleted_at
  }

  async isTeamLead(teamId: string, userId: string): Promise<boolean> {
    const member = await this.teamMembersRepository.findOne(teamId, userId)
    return member?.role === TeamRole.LEAD && !member.deleted_at
  }
}
