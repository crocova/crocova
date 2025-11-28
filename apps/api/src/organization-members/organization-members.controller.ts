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
import { OrganizationMembersService } from "./organization-members.service"
import { OrganizationsService } from "../organizations/organizations.service"
import { JwtAuthGuard } from "../auth/jwt-auth.guard"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"

@ApiTags("organization-members")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/members")
export class OrganizationMembersController {
  constructor(
    private readonly membersService: OrganizationMembersService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Get()
  @ApiOperation({ summary: "List all members of an organization" })
  async findAll(@Param("organizationId") organizationId: string, @Request() req) {
    // Verify user is a member
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.membersService.findAll(organizationId)
  }

  @Get(":userId")
  @ApiOperation({ summary: "Get a specific member" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("userId") userId: string,
    @Request() req
  ) {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.membersService.findOne(organizationId, userId)
  }

  @Post()
  @ApiOperation({ summary: "Add a member to the organization" })
  async addMember(
    @Param("organizationId") organizationId: string,
    @Request() req,
    @Body() addMemberDto: { userId: string; role?: OrganizationRole }
  ) {
    // Only owner/admin can add members
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.membersService.addMember(organizationId, req.user.id, addMemberDto)
  }

  @Patch(":userId")
  @ApiOperation({ summary: "Update member role" })
  async updateRole(
    @Param("organizationId") organizationId: string,
    @Param("userId") userId: string,
    @Request() req,
    @Body() updateDto: { role: OrganizationRole }
  ) {
    // Only owner/admin can change roles
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.membersService.updateRole(organizationId, userId, req.user.id, updateDto.role)
  }

  @Delete(":userId")
  @ApiOperation({ summary: "Remove a member from the organization" })
  async removeMember(
    @Param("organizationId") organizationId: string,
    @Param("userId") userId: string,
    @Request() req
  ) {
    // Only owner/admin can remove members
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.membersService.removeMember(organizationId, userId, req.user.id)
  }

  @Post("leave")
  @ApiOperation({ summary: "Leave the organization" })
  async leaveOrganization(@Param("organizationId") organizationId: string, @Request() req) {
    return this.membersService.leaveOrganization(organizationId, req.user.id)
  }
}
