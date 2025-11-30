import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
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
import { UserDto } from "../../users/dtos/user.dto"
import { CreateOrganizationDto } from "../dtos/create-organization.dto"
import {
  OrganizationDto,
  OrganizationWithDetailsDto,
  OrganizationWithUserRoleDto,
} from "../dtos/organization.dto"
import { UpdateOrganizationDto } from "../dtos/update-organization.dto"
import { OrganizationsService } from "../services/organizations.service"

@ApiTags("organizations")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations")
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Post()
  @ApiOperation({ summary: "Create a new organization" })
  @ApiResponse({
    status: 201,
    description: "Organization created successfully",
    type: OrganizationDto,
  })
  @ApiResponse({ status: 400, description: "Invalid input data" })
  async create(
    @Request() req: { user: UserDto },
    @Body() createOrgDto: CreateOrganizationDto
  ): Promise<OrganizationDto> {
    return this.organizationsService.create(req.user.id, createOrgDto)
  }

  @Get("my")
  @ApiOperation({ summary: "Get all organizations for current user" })
  @ApiResponse({
    status: 200,
    description: "List of user organizations",
    type: [OrganizationWithUserRoleDto],
  })
  async findMyOrganizations(
    @Request() req: { user: UserDto }
  ): Promise<OrganizationWithUserRoleDto[]> {
    return this.organizationsService.findAllForUser(req.user.id)
  }

  @Get("current")
  @ApiOperation({ summary: "Get current organization" })
  @ApiResponse({
    status: 200,
    description: "Current organization details",
    type: OrganizationWithDetailsDto,
  })
  async getCurrentOrganization(
    @Request() req: { user: UserDto }
  ): Promise<OrganizationWithDetailsDto | null> {
    if (!req.user.currentOrganizationId) {
      return null
    }
    return this.organizationsService.findById(req.user.currentOrganizationId)
  }

  @Get(":id")
  @ApiOperation({ summary: "Get organization by ID" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Organization details",
    type: OrganizationWithDetailsDto,
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Organization not found" })
  async findOne(
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<OrganizationWithDetailsDto> {
    // Check if user is a member
    const isMember = await this.organizationsService.isMember(id, req.user.id)
    if (!isMember && req.user.role !== "ADMIN") {
      throw new ForbiddenException("Not a member of this organization")
    }
    return this.organizationsService.findById(id)
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update organization" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Organization updated successfully",
    type: OrganizationDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Organization not found" })
  async update(
    @Param("id") id: string,
    @Request() req: { user: UserDto },
    @Body() updateOrgDto: UpdateOrganizationDto
  ): Promise<OrganizationDto> {
    return this.organizationsService.update(id, req.user.id, updateOrgDto)
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete organization" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Organization deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 403, description: "Only owner can delete organization" })
  @ApiResponse({ status: 404, description: "Organization not found" })
  async remove(
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    return this.organizationsService.delete(id, req.user.id)
  }

  @Post(":id/switch")
  @ApiOperation({ summary: "Switch to this organization" })
  @ApiParam({ name: "id", description: "Organization ID" })
  @ApiResponse({ status: 200, description: "Switched to organization successfully" })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async switchOrganization(
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean; organizationId: string }> {
    return this.organizationsService.switchOrganization(req.user.id, id)
  }
}
