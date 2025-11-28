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
} from "@nestjs/common"
import { TeamsService } from "./teams.service"
import { OrganizationsService } from "../organizations/organizations.service"
import { JwtAuthGuard } from "../auth/jwt-auth.guard"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"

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
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req,
    @Body() createDto: { name: string; description?: string }
  ) {
    // Only owner/admin can create teams
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.teamsService.create(organizationId, req.user.id, createDto)
  }

  @Get()
  @ApiOperation({ summary: "List all teams in an organization" })
  async findAll(@Param("organizationId") organizationId: string, @Request() req) {
    // Any member can view teams
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.teamsService.findAll(organizationId)
  }

  @Get(":teamId")
  @ApiOperation({ summary: "Get team details" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("teamId") teamId: string,
    @Request() req
  ) {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.teamsService.findById(teamId)
  }

  @Patch(":teamId")
  @ApiOperation({ summary: "Update team" })
  async update(
    @Param("organizationId") organizationId: string,
    @Param("teamId") teamId: string,
    @Request() req,
    @Body() updateDto: { name?: string; description?: string; settings?: Record<string, unknown> }
  ) {
    // Check if user is org admin/owner or team lead
    const membership = await this.organizationsService.getMembership(organizationId, req.user.id)
    const isTeamLead = await this.teamsService.isTeamLead(teamId, req.user.id)

    if (
      !membership ||
      (membership.role !== OrganizationRole.OWNER &&
        membership.role !== OrganizationRole.ADMIN &&
        !isTeamLead)
    ) {
      throw new Error("You do not have permission to update this team")
    }

    return this.teamsService.update(teamId, req.user.id, updateDto)
  }

  @Delete(":teamId")
  @ApiOperation({ summary: "Delete team" })
  async remove(
    @Param("organizationId") organizationId: string,
    @Param("teamId") teamId: string,
    @Request() req
  ) {
    // Only org owner/admin can delete teams
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.teamsService.delete(teamId, req.user.id)
  }
}
