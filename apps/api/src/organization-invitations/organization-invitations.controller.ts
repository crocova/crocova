import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from "@nestjs/common"
import { OrganizationInvitationsService } from "./organization-invitations.service"
import { OrganizationsService } from "../organizations/organizations.service"
import { JwtAuthGuard } from "../auth/jwt-auth.guard"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"

@ApiTags("organization-invitations")
@ApiBearerAuth()
@Controller()
export class OrganizationInvitationsController {
  constructor(
    private readonly invitationsService: OrganizationInvitationsService,
    private readonly organizationsService: OrganizationsService
  ) {}

  // Scoped endpoints under /organizations/:organizationId/invitations
  @UseGuards(JwtAuthGuard)
  @Post("organizations/:organizationId/invitations")
  @ApiOperation({ summary: "Send an organization invitation" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req,
    @Body()
    createDto: {
      email: string
      role?: OrganizationRole
      message?: string
    }
  ) {
    // Only owner/admin can send invitations
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.invitationsService.create(organizationId, req.user.id, createDto)
  }

  @UseGuards(JwtAuthGuard)
  @Get("organizations/:organizationId/invitations")
  @ApiOperation({ summary: "List all invitations for an organization" })
  async findAll(@Param("organizationId") organizationId: string, @Request() req) {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.invitationsService.findAll(organizationId)
  }

  @UseGuards(JwtAuthGuard)
  @Delete("organizations/:organizationId/invitations/:id")
  @ApiOperation({ summary: "Revoke an invitation" })
  async revoke(
    @Param("organizationId") organizationId: string,
    @Param("id") id: string,
    @Request() req
  ) {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.invitationsService.revoke(id, req.user.id)
  }

  @UseGuards(JwtAuthGuard)
  @Post("organizations/:organizationId/invitations/:id/resend")
  @ApiOperation({ summary: "Resend an invitation" })
  async resend(
    @Param("organizationId") organizationId: string,
    @Param("id") id: string,
    @Request() req
  ) {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.invitationsService.resend(id)
  }

  // Public endpoints for accepting invitations
  @Get("organization-invitations/:token/validate")
  @ApiOperation({ summary: "Validate an organization invitation token" })
  async validateToken(@Param("token") token: string, @Query("email") email?: string) {
    return this.invitationsService.validateToken(token, email)
  }

  @UseGuards(JwtAuthGuard)
  @Post("organization-invitations/:token/accept")
  @ApiOperation({ summary: "Accept an organization invitation" })
  async accept(@Param("token") token: string, @Request() req) {
    return this.invitationsService.accept(token, req.user.id)
  }
}
