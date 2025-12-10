import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common"
import { TeamRole } from "@prisma/client"

import { OrganizationEventsService } from "../../organizations/services/organization-events.service"
import { CreateTeamDto } from "../dtos/create-team.dto"
import { TeamDto, TeamWithDetailsDto, TeamWithMembersDto } from "../dtos/team.dto"
import { UpdateTeamDto } from "../dtos/update-team.dto"
import { TeamsRepository } from "../repositories/teams.repository"

@Injectable()
export class TeamsService {
  constructor(
    private readonly teamsRepository: TeamsRepository,
    private readonly organizationEventsService: OrganizationEventsService
  ) {}

  async create(
    organizationId: string,
    createdByUserId: string,
    data: CreateTeamDto
  ): Promise<TeamDto> {
    // Check if team name already exists in this org
    const existing = await this.teamsRepository.findByName(organizationId, data.name)

    if (existing) {
      throw new BadRequestException("A team with this name already exists")
    }

    const team = await this.teamsRepository.create({
      organizationId,
      name: data.name,
      description: data.description,
      createdBy: createdByUserId,
    })

    // Add creator as team lead
    await this.teamsRepository.createTeamLead(team.id, createdByUserId)

    await this.organizationEventsService.logTeamCreated(
      organizationId,
      createdByUserId,
      team.id,
      team.name
    )

    return team
  }

  async findAll(organizationId: string): Promise<TeamWithDetailsDto[]> {
    return this.teamsRepository.findAll(organizationId)
  }

  async findById(teamId: string): Promise<TeamWithMembersDto> {
    const team = await this.teamsRepository.findById(teamId)

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    return team
  }

  async update(teamId: string, updatedByUserId: string, data: UpdateTeamDto): Promise<TeamDto> {
    const team = await this.teamsRepository.findById(teamId)

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    // Check for name uniqueness if name is being changed
    if (data.name && data.name !== team.name) {
      const existing = await this.teamsRepository.findByName(team.organizationId, data.name)

      if (existing) {
        throw new BadRequestException("A team with this name already exists")
      }
    }

    const updated = await this.teamsRepository.update(teamId, {
      name: data.name,
      description: data.description,
      settings: data.settings as object,
    })

    await this.organizationEventsService.logTeamUpdated(
      team.organizationId,
      updatedByUserId,
      teamId,
      Object.keys(data)
    )

    return updated
  }

  async delete(teamId: string, deletedByUserId: string): Promise<{ success: boolean }> {
    const team = await this.teamsRepository.findById(teamId)

    if (!team) {
      throw new NotFoundException("Team not found")
    }

    // Soft delete team and members
    await this.teamsRepository.softDelete(teamId)
    await this.teamsRepository.softDeleteMembers(teamId)

    await this.organizationEventsService.logTeamDeleted(
      team.organizationId,
      deletedByUserId,
      teamId,
      { name: team.name }
    )

    return { success: true }
  }

  async isTeamLead(teamId: string, userId: string): Promise<boolean> {
    const membership = await this.teamsRepository.findTeamMembership(teamId, userId)
    return membership?.role === TeamRole.LEAD
  }

  async getTeamOrganizationId(teamId: string): Promise<string> {
    const organizationId = await this.teamsRepository.getOrganizationId(teamId)

    if (!organizationId) {
      throw new NotFoundException("Team not found")
    }

    return organizationId
  }
}
