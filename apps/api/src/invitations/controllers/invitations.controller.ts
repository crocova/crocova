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
import { UserDto } from "../../users/dtos/user.dto"
import { CreateInvitationDto } from "../dtos/create-invitation.dto"
import { InvitationDto, InvitationWithInviterDto } from "../dtos/invitation.dto"
import { InvitationsService } from "../services/invitations.service"

@ApiTags("invitations")
@ApiBearerAuth()
@Controller("invitations")
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiOperation({ summary: "Create a new invitation" })
  @ApiResponse({ status: 201, description: "Invitation created successfully", type: InvitationDto })
  @ApiResponse({ status: 400, description: "Invitation already exists for this email" })
  async create(
    @Request() req: { user: UserDto },
    @Body() createInvitationDto: CreateInvitationDto
  ): Promise<InvitationDto> {
    return this.invitationsService.create({
      email: createInvitationDto.email,
      role: createInvitationDto.role,
      expiresAt: createInvitationDto.expiresAt,
      invitedBy: req.user.id,
    })
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  @ApiOperation({ summary: "Get all invitations" })
  @ApiResponse({
    status: 200,
    description: "List of invitations",
    type: [InvitationWithInviterDto],
  })
  async findAll(@Request() req: { user: UserDto }): Promise<InvitationWithInviterDto[]> {
    // Only admins can see all invitations
    if (req.user.role === "ADMIN") {
      return this.invitationsService.findAll()
    }
    // Regular users can only see their own invitations
    return this.invitationsService.findAll(req.user.id)
  }

  @UseGuards(JwtAuthGuard)
  @Post(":token/accept")
  @ApiOperation({ summary: "Accept an invitation" })
  @ApiParam({ name: "token", description: "Invitation token" })
  @ApiResponse({
    status: 200,
    description: "Invitation accepted successfully",
    type: InvitationDto,
  })
  @ApiResponse({ status: 400, description: "Invitation already processed or expired" })
  @ApiResponse({ status: 404, description: "Invalid invitation token" })
  async accept(
    @Param("token") token: string,
    @Request() req: { user: UserDto }
  ): Promise<InvitationDto> {
    return this.invitationsService.accept(token, req.user.id)
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  @ApiOperation({ summary: "Revoke an invitation" })
  @ApiParam({ name: "id", description: "Invitation ID" })
  @ApiResponse({ status: 200, description: "Invitation revoked successfully", type: InvitationDto })
  @ApiResponse({ status: 400, description: "Cannot revoke this invitation" })
  @ApiResponse({ status: 404, description: "Invitation not found" })
  async revoke(@Param("id") id: string, @Request() req: { user: UserDto }): Promise<InvitationDto> {
    return this.invitationsService.revoke(id, req.user.id)
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id/resend")
  @ApiOperation({ summary: "Resend an invitation" })
  @ApiParam({ name: "id", description: "Invitation ID" })
  @ApiResponse({ status: 200, description: "Invitation resent successfully", type: InvitationDto })
  @ApiResponse({ status: 400, description: "Cannot resend this invitation" })
  @ApiResponse({ status: 404, description: "Invitation not found" })
  async resend(@Param("id") id: string): Promise<InvitationDto> {
    return this.invitationsService.resend(id)
  }
}
