import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Request,
  UseGuards,
} from "@nestjs/common"
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { PermissionsService } from "../../permissions/services/permissions.service"
import { PermissionAction, PermissionResource } from "../../permissions/types/permission.types"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateOrganizationInvitationDto } from "../dtos/create-organization-invitation.dto"
import {
  AcceptInvitationResponseDto,
  OrganizationInvitationDto,
  OrganizationInvitationWithDetailsDto,
  ValidateTokenResponseDto,
} from "../dtos/organization-invitation.dto"
import { OrganizationInvitationsService } from "../services/organization-invitations.service"

@ApiTags("organization-invitations")
@ApiBearerAuth()
@Controller()
export class OrganizationInvitationsController {
  constructor(
    private readonly invitationsService: OrganizationInvitationsService,
    private readonly permissionsService: PermissionsService
  ) {}

  // Scoped endpoints under /organizations/:organizationId/invitations
  @UseGuards(JwtAuthGuard)
  @Post("organizations/:organizationId/invitations")
  @ApiOperation({ summary: "Send an organization invitation" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 201,
    description: "Invitation sent successfully",
    type: OrganizationInvitationWithDetailsDto,
  })
  @ApiResponse({
    status: 400,
    description: "Invitation already exists or user is already a member",
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateOrganizationInvitationDto
  ): Promise<OrganizationInvitationWithDetailsDto> {
    // Only users who can manage members can send invitations
    await this.permissionsService.requirePermission(
      organizationId,
      req.user.id,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_MEMBER
    )

    return this.invitationsService.create(organizationId, req.user.id, createDto)
  }

  @UseGuards(JwtAuthGuard)
  @Get("organizations/:organizationId/invitations")
  @ApiOperation({ summary: "List all invitations for an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "List of invitations",
    type: [OrganizationInvitationWithDetailsDto],
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<OrganizationInvitationWithDetailsDto[]> {
    await this.permissionsService.requirePermission(
      organizationId,
      req.user.id,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_MEMBER
    )

    return this.invitationsService.findAll(organizationId)
  }

  @UseGuards(JwtAuthGuard)
  @Delete("organizations/:organizationId/invitations/:id")
  @ApiOperation({ summary: "Revoke an invitation" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "id", description: "Invitation ID" })
  @ApiResponse({
    status: 200,
    description: "Invitation revoked successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 400, description: "Cannot revoke this invitation" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Invitation not found" })
  async revoke(
    @Param("organizationId") organizationId: string,
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.permissionsService.requirePermission(
      organizationId,
      req.user.id,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_MEMBER
    )

    return this.invitationsService.revoke(id, req.user.id)
  }

  @UseGuards(JwtAuthGuard)
  @Post("organizations/:organizationId/invitations/:id/resend")
  @ApiOperation({ summary: "Resend an invitation" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "id", description: "Invitation ID" })
  @ApiResponse({
    status: 200,
    description: "Invitation resent successfully",
    type: OrganizationInvitationDto,
  })
  @ApiResponse({ status: 400, description: "Cannot resend this invitation" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Invitation not found" })
  async resend(
    @Param("organizationId") organizationId: string,
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<OrganizationInvitationDto> {
    await this.permissionsService.requirePermission(
      organizationId,
      req.user.id,
      PermissionAction.MANAGE,
      PermissionResource.ORGANIZATION_MEMBER
    )

    return this.invitationsService.resend(id)
  }

  // Public endpoints for accepting invitations
  @Get("organization-invitations/:token/validate")
  @ApiOperation({ summary: "Validate an organization invitation token" })
  @ApiParam({ name: "token", description: "Invitation token" })
  @ApiQuery({ name: "email", required: false, description: "Optional email to verify against" })
  @ApiResponse({
    status: 200,
    description: "Token validation result",
    type: ValidateTokenResponseDto,
  })
  @ApiResponse({ status: 400, description: "Invitation expired or already processed" })
  @ApiResponse({ status: 403, description: "Invitation is for a different email" })
  @ApiResponse({ status: 404, description: "Invalid invitation token" })
  async validateToken(
    @Param("token") token: string,
    @Query("email") email?: string
  ): Promise<ValidateTokenResponseDto> {
    return this.invitationsService.validateToken(token, email)
  }

  @UseGuards(JwtAuthGuard)
  @Post("organization-invitations/:token/accept")
  @ApiOperation({ summary: "Accept an organization invitation" })
  @ApiParam({ name: "token", description: "Invitation token" })
  @ApiResponse({
    status: 200,
    description: "Invitation accepted successfully",
    type: AcceptInvitationResponseDto,
  })
  @ApiResponse({ status: 400, description: "Invitation expired or already processed" })
  @ApiResponse({ status: 403, description: "Invitation is for a different email" })
  @ApiResponse({ status: 404, description: "Invalid invitation token" })
  async accept(
    @Param("token") token: string,
    @Request() req: { user: UserDto }
  ): Promise<AcceptInvitationResponseDto> {
    return this.invitationsService.accept(token, req.user.id)
  }
}
