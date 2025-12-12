import { Body, Controller, Delete, Get, Param, Post, Request, UseGuards } from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateTeamDto } from "../dtos/create-team.dto"
import { TeamDto, TeamWithDetailsDto } from "../dtos/team.dto"
import { TeamsService } from "../services/teams.service"

@ApiTags("teams")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/teams")
export class TeamsController {
  constructor(
    private readonly teamsService: TeamsService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new team" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 201, description: "Team created successfully", type: TeamDto })
  @ApiResponse({ status: 400, description: "Team name already exists" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateTeamDto
  ): Promise<TeamDto> {
    // Only owner/admin can create teams
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.teamsService.create(organizationId, req.user.id, createDto)
  }

  @Get()
  @ApiOperation({ summary: "List all teams in an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({ status: 200, description: "List of teams", type: [TeamWithDetailsDto] })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<TeamWithDetailsDto[]> {
    // Any member can view teams
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.teamsService.findAll(organizationId)
  }

  @Delete(":teamId")
  @ApiOperation({ summary: "Delete team" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "teamId", description: "Team ID" })
  @ApiResponse({ status: 200, description: "Team deleted successfully", type: SuccessResponseDto })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Team not found" })
  async remove(
    @Param("organizationId") organizationId: string,
    @Param("teamId") teamId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    // Only org owner/admin can delete teams
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.teamsService.delete(teamId, req.user.id)
  }
}
