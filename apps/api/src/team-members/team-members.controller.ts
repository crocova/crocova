import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  ForbiddenException,
} from "@nestjs/common"
import { TeamMembersService } from "./team-members.service"
import { TeamsService } from "../teams/teams.service"
import { OrganizationsService } from "../organizations/organizations.service"
import { JwtAuthGuard } from "../auth/jwt-auth.guard"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { OrganizationRole, TeamRole } from "@prisma/client"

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
  async findAll(@Param("teamId") teamId: string, @Request() req) {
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
  async addMember(
    @Param("teamId") teamId: string,
    @Request() req,
    @Body() addDto: { userId: string; role?: TeamRole }
  ) {
    await this.checkPermission(teamId, req.user.id, true)

    return this.teamMembersService.addMember(teamId, req.user.id, addDto)
  }

  @Patch(":userId")
  @ApiOperation({ summary: "Update team member role" })
  async updateRole(
    @Param("teamId") teamId: string,
    @Param("userId") userId: string,
    @Request() req,
    @Body() updateDto: { role: TeamRole }
  ) {
    await this.checkPermission(teamId, req.user.id, true)

    return this.teamMembersService.updateRole(teamId, userId, req.user.id, updateDto.role)
  }

  @Delete(":userId")
  @ApiOperation({ summary: "Remove a member from the team" })
  async removeMember(
    @Param("teamId") teamId: string,
    @Param("userId") userId: string,
    @Request() req
  ) {
    // Users can remove themselves, or leads/admins can remove others
    if (userId !== req.user.id) {
      await this.checkPermission(teamId, req.user.id, true)
    }

    return this.teamMembersService.removeMember(teamId, userId, req.user.id)
  }
}
