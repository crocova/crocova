import {
  Body,
  Controller,
  Delete,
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
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { AddMemberDto } from "../dtos/add-member.dto"
import { OrganizationMemberWithUserDto } from "../dtos/organization-member.dto"
import { UpdateMemberRoleDto } from "../dtos/update-member-role.dto"
import { OrganizationMembersService } from "../services/organization-members.service"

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
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "List of organization members",
    type: [OrganizationMemberWithUserDto],
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<OrganizationMemberWithUserDto[]> {
    // Verify user is a member
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.membersService.findAll(organizationId)
  }

  @Post()
  @ApiOperation({ summary: "Add a member to the organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 201,
    description: "Member added successfully",
    type: OrganizationMemberWithUserDto,
  })
  @ApiResponse({ status: 400, description: "User is already a member" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "User not found" })
  async addMember(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() addMemberDto: AddMemberDto
  ): Promise<OrganizationMemberWithUserDto> {
    // Only owner/admin can add members
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.membersService.addMember(organizationId, req.user.id, addMemberDto)
  }

  @Patch(":userId")
  @ApiOperation({ summary: "Update member role" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "userId", description: "Target user ID" })
  @ApiResponse({
    status: 200,
    description: "Member role updated successfully",
    type: OrganizationMemberWithUserDto,
  })
  @ApiResponse({ status: 400, description: "Cannot demote owner" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Member not found" })
  async updateRole(
    @Param("organizationId") organizationId: string,
    @Param("userId") userId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateMemberRoleDto
  ): Promise<OrganizationMemberWithUserDto> {
    // Only owner/admin can change roles
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.membersService.updateRole(organizationId, userId, req.user.id, updateDto.role)
  }

  @Delete(":userId")
  @ApiOperation({ summary: "Remove a member from the organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "userId", description: "Target user ID" })
  @ApiResponse({
    status: 200,
    description: "Member removed successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 400, description: "Cannot remove organization owner" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Member not found" })
  async removeMember(
    @Param("organizationId") organizationId: string,
    @Param("userId") userId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    // Only owner/admin can remove members
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.membersService.removeMember(organizationId, userId, req.user.id)
  }

  @Post("leave")
  @ApiOperation({ summary: "Leave the organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Left organization successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 400, description: "Owner cannot leave" })
  @ApiResponse({ status: 404, description: "Not a member of this organization" })
  async leaveOrganization(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    return this.membersService.leaveOrganization(organizationId, req.user.id)
  }
}
