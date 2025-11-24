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
  Patch,
} from "@nestjs/common"
import { InvitationsService } from "./invitations.service"
import { JwtAuthGuard } from "../auth/jwt-auth.guard"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"

@ApiTags("invitations")
@ApiBearerAuth()
@Controller("invitations")
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiOperation({ summary: "Create a new invitation" })
  async create(@Request() req, @Body() createInvitationDto: { email: string; role?: any }) {
    return this.invitationsService.create({
      email: createInvitationDto.email,
      role: createInvitationDto.role,
      invitedBy: req.user.id,
    })
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  @ApiOperation({ summary: "Get all invitations" })
  async findAll(@Request() req) {
    // Only admins can see all invitations
    if (req.user.role === "ADMIN") {
      return this.invitationsService.findAll()
    }
    // Regular users can only see their own invitations
    return this.invitationsService.findAll(req.user.id)
  }

  @Get(":token/validate")
  @ApiOperation({ summary: "Validate invitation token" })
  async validateToken(@Param("token") token: string, @Query("email") email: string) {
    return this.invitationsService.validateInvitation(token, email)
  }

  @UseGuards(JwtAuthGuard)
  @Post(":token/accept")
  @ApiOperation({ summary: "Accept an invitation" })
  async accept(@Param("token") token: string, @Request() req) {
    return this.invitationsService.accept(token, req.user.id)
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  @ApiOperation({ summary: "Revoke an invitation" })
  async revoke(@Param("id") id: string, @Request() req) {
    return this.invitationsService.revoke(id, req.user.id)
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id/resend")
  @ApiOperation({ summary: "Resend an invitation" })
  async resend(@Param("id") id: string) {
    return this.invitationsService.resend(id)
  }
}
