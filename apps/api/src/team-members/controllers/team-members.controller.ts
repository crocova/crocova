import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { TeamsService } from "../../teams/services/teams.service"
import { AddTeamMemberDto, TeamMemberWithUserDto, UpdateTeamMemberRoleDto } from "../dtos"
import { TeamMembersService } from "../services/team-members.service"

@ApiTags("team-members")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("teams/:teamId/members")
export class TeamMembersController {
  constructor(
    private readonly teamMembersService: TeamMembersService,
    private readonly teamsService: TeamsService,
    private readonly organizationsService: OrganizationsService
  ) {}

  private async checkPermission(
    teamId: string,
    userId: string,
    requireLead: boolean = false
  ): Promise<void> {
    const organizationId = await this.teamsService.getTeamOrganizationId(teamId)
    const orgMembership = await this.organizationsService.getMembership(organizationId, userId)

    if (!orgMembership) {
      throw new ForbiddenException("You are not a member of this organization")
    }

    // Org owners and admins can do everything
    if (
      orgMembership.role === OrganizationRole.OWNER ||
      orgMembership.role === OrganizationRole.ADMIN
    ) {
      return
    }

    // For team-specific operations, check if user is team lead
    if (requireLead) {
      const isLead = await this.teamMembersService.isTeamLead(teamId, userId)
      if (!isLead) {
        throw new ForbiddenException("You must be a team lead to perform this action")
      }
    }
  }

  @Get()
  @ApiOperation({ summary: "List all members of a team" })
  @ApiParam({ name: "teamId", description: "Team ID" })
  @ApiResponse({
    status: 200,
    description: "List of team members",
    type: [TeamMemberWithUserDto],
  })
  async findAll(@Param("teamId") teamId: string, @Request() req): Promise<TeamMemberWithUserDto[]> {
    const organizationId = await this.teamsService.getTeamOrganizationId(teamId)

    // Any org member can view team members
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.teamMembersService.findAll(teamId)
  }

  @Post()
  @ApiOperation({ summary: "Add a member to the team" })
  @ApiParam({ name: "teamId", description: "Team ID" })
  @ApiResponse({
    status: 201,
    description: "Member added successfully",
    type: TeamMemberWithUserDto,
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 404, description: "Team not found" })
  async addMember(
    @Param("teamId") teamId: string,
    @Request() req,
    @Body() addDto: AddTeamMemberDto
  ): Promise<TeamMemberWithUserDto> {
    await this.checkPermission(teamId, req.user.id, true)

    return this.teamMembersService.addMember(teamId, req.user.id, addDto)
  }

  @Patch(":userId")
  @ApiOperation({ summary: "Update team member role" })
  @ApiParam({ name: "teamId", description: "Team ID" })
  @ApiParam({ name: "userId", description: "User ID of the member to update" })
  @ApiResponse({
    status: 200,
    description: "Member role updated successfully",
    type: TeamMemberWithUserDto,
  })
  @ApiResponse({ status: 404, description: "Team or member not found" })
  async updateRole(
    @Param("teamId") teamId: string,
    @Param("userId") userId: string,
    @Request() req,
    @Body() updateDto: UpdateTeamMemberRoleDto
  ): Promise<TeamMemberWithUserDto> {
    await this.checkPermission(teamId, req.user.id, true)

    return this.teamMembersService.updateRole(teamId, userId, req.user.id, updateDto.role)
  }

  @Delete(":userId")
  @ApiOperation({ summary: "Remove a member from the team" })
  @ApiParam({ name: "teamId", description: "Team ID" })
  @ApiParam({ name: "userId", description: "User ID of the member to remove" })
  @ApiResponse({
    status: 200,
    description: "Member removed successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 404, description: "Team or member not found" })
  async removeMember(
    @Param("teamId") teamId: string,
    @Param("userId") userId: string,
    @Request() req
  ): Promise<SuccessResponseDto> {
    // Users can remove themselves, or leads/admins can remove others
    if (userId !== req.user.id) {
      await this.checkPermission(teamId, req.user.id, true)
    }

    return this.teamMembersService.removeMember(teamId, userId, req.user.id)
  }
}
