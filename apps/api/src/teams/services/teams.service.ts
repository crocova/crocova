import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common"

import { CrocovaLogger, getLoggerToken } from "@crocova/logger"

import { OrganizationEventsService } from "../../organizations/services/organization-events.service"
import { CreateTeamDto } from "../dtos/create-team.dto"
import { TeamDto, TeamWithDetailsDto } from "../dtos/team.dto"
import { TeamsRepository } from "../repositories/teams.repository"

@Injectable()
export class TeamsService {
  constructor(
    @Inject(getLoggerToken(TeamsService.name))
    private readonly logger: CrocovaLogger,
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

    this.logger.log("Team created", { teamId: team.id, organizationId, name: team.name })
    return team
  }

  async findAll(organizationId: string): Promise<TeamWithDetailsDto[]> {
    return this.teamsRepository.findAll(organizationId)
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

    this.logger.log("Team deleted", {
      teamId,
      organizationId: team.organizationId,
      name: team.name,
    })
    return { success: true }
  }

  async getTeamOrganizationId(teamId: string): Promise<string> {
    const organizationId = await this.teamsRepository.getOrganizationId(teamId)

    if (!organizationId) {
      throw new NotFoundException("Team not found")
    }

    return organizationId
  }
}
