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
import { OrganizationsService } from "./organizations.service"
import { JwtAuthGuard } from "../auth/jwt-auth.guard"
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger"

@ApiTags("organizations")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations")
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Post()
  @ApiOperation({ summary: "Create a new organization" })
  async create(
    @Request() req,
    @Body()
    createOrgDto: {
      name: string
      description?: string
      website?: string
      billingEmail?: string
    }
  ) {
    return this.organizationsService.create(req.user.id, createOrgDto)
  }

  @Get("my")
  @ApiOperation({ summary: "Get all organizations for current user" })
  async findMyOrganizations(@Request() req) {
    return this.organizationsService.findAllForUser(req.user.id)
  }

  @Get("current")
  @ApiOperation({ summary: "Get current organization" })
  async getCurrentOrganization(@Request() req) {
    if (!req.user.current_organization_id) {
      return null
    }
    return this.organizationsService.findById(req.user.current_organization_id)
  }

  @Get(":id")
  @ApiOperation({ summary: "Get organization by ID" })
  async findOne(@Param("id") id: string, @Request() req) {
    // Check if user is a member
    const isMember = await this.organizationsService.isMember(id, req.user.id)
    if (!isMember && req.user.role !== "ADMIN") {
      return { error: "Not a member of this organization" }
    }
    return this.organizationsService.findById(id)
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update organization" })
  async update(
    @Param("id") id: string,
    @Request() req,
    @Body()
    updateOrgDto: {
      name?: string
      description?: string
      website?: string
      billingEmail?: string
      settings?: Record<string, unknown>
    }
  ) {
    return this.organizationsService.update(id, req.user.id, updateOrgDto)
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete organization" })
  async remove(@Param("id") id: string, @Request() req) {
    return this.organizationsService.delete(id, req.user.id)
  }

  @Post(":id/switch")
  @ApiOperation({ summary: "Switch to this organization" })
  async switchOrganization(@Param("id") id: string, @Request() req) {
    return this.organizationsService.switchOrganization(req.user.id, id)
  }
}
