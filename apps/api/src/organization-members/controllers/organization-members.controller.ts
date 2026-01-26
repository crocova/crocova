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

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { CheckPermission } from "../../permissions/decorators/check-permission.decorator"
import { PermissionsGuard } from "../../permissions/guards/permissions.guard"
import { UserDto } from "../../users/dtos/user.dto"
import { OrganizationMemberWithUserDto } from "../dtos/organization-member.dto"
import { TransferOwnershipDto } from "../dtos/transfer-ownership.dto"
import { UpdateMemberRoleDto } from "../dtos/update-member-role.dto"
import { OrganizationMembersService } from "../services/organization-members.service"

@ApiTags("organization-members")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("organizations/:organizationId/members")
export class OrganizationMembersController {
  constructor(private readonly membersService: OrganizationMembersService) {}

  @Get()
  @CheckPermission("read", "OrganizationMember")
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
    @Request() _req: { user: UserDto }
  ): Promise<OrganizationMemberWithUserDto[]> {
    return this.membersService.findAll(organizationId)
  }

  @Patch(":userId")
  @CheckPermission("manage", "OrganizationMember")
  @ApiOperation({ summary: "Update member role" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "userId", description: "Target user ID" })
  @ApiResponse({
    status: 200,
    description: "Member role updated successfully",
    type: OrganizationMemberWithUserDto,
  })
  @ApiResponse({ status: 400, description: "Cannot change owner role" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Member or role not found" })
  async updateRole(
    @Param("organizationId") organizationId: string,
    @Param("userId") userId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateMemberRoleDto
  ): Promise<OrganizationMemberWithUserDto> {
    return this.membersService.updateRole(
      organizationId,
      userId,
      req.user.id,
      updateDto.customRoleId
    )
  }

  @Delete(":userId")
  @CheckPermission("manage", "OrganizationMember")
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
    return this.membersService.removeMember(organizationId, userId, req.user.id)
  }

  @Post("transfer-ownership")
  @CheckPermission("manage", "OrganizationMember")
  @ApiOperation({ summary: "Transfer organization ownership to another member" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Ownership transferred successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 400, description: "Only the current owner can transfer ownership" })
  @ApiResponse({ status: 404, description: "Target member not found" })
  async transferOwnership(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() dto: TransferOwnershipDto
  ): Promise<{ success: boolean }> {
    return this.membersService.transferOwnership(organizationId, req.user.id, dto.newOwnerId)
  }
}
