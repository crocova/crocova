import { Body, Controller, Get, Post, Request, UseGuards } from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuperadminGuard } from "../../auth/guards/superadmin.guard"
import {
  AdminOrganizationDto,
  AdminStatsDto,
  CreateOrganizationWithOwnerDto,
  CreateOrganizationWithOwnerResponseDto,
} from "../dtos"
import { AdminService } from "../services/admin.service"

@ApiTags("Admin")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, SuperadminGuard)
@Controller("admin")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @ApiOperation({ summary: "Get platform stats (superadmin only)" })
  @ApiResponse({
    status: 200,
    description: "Platform statistics",
    type: AdminStatsDto,
  })
  @Get("stats")
  async getStats(): Promise<AdminStatsDto> {
    return this.adminService.getStats()
  }

  @ApiOperation({ summary: "Get all organizations (superadmin only)" })
  @ApiResponse({
    status: 200,
    description: "List of all organizations",
    type: [AdminOrganizationDto],
  })
  @Get("organizations")
  async getAllOrganizations(): Promise<AdminOrganizationDto[]> {
    return this.adminService.getAllOrganizations()
  }

  @ApiOperation({ summary: "Create organization with owner (superadmin only)" })
  @ApiResponse({
    status: 201,
    description: "Organization created successfully",
    type: CreateOrganizationWithOwnerResponseDto,
  })
  @ApiResponse({ status: 400, description: "Bad request" })
  @Post("organizations")
  async createOrganizationWithOwner(
    @Body() body: CreateOrganizationWithOwnerDto,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    @Request() req: any
  ): Promise<CreateOrganizationWithOwnerResponseDto> {
    return this.adminService.createOrganizationWithOwner(body, req.user.sub)
  }
}
