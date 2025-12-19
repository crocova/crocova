import { Controller, Get, Param, Request, UseGuards } from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { ApplicationAnalyticsDto } from "../dtos/analytics.dto"
import { ApplicationTimeSeriesDto } from "../dtos/time-series.dto"
import { ApplicationsService } from "../services/applications.service"

@ApiTags("applications")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/applications")
export class ApplicationsController {
  constructor(
    private readonly applicationsService: ApplicationsService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Get("analytics")
  @ApiOperation({ summary: "Get application analytics for an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Application analytics data",
    type: ApplicationAnalyticsDto,
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async getAnalytics(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<ApplicationAnalyticsDto> {
    // Require at least VIEWER role to access analytics
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.applicationsService.getAnalytics(organizationId)
  }

  @Get("analytics/time-series")
  @ApiOperation({ summary: "Get application time-series data for charts" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Time-series data for charts",
    type: ApplicationTimeSeriesDto,
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async getTimeSeries(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<ApplicationTimeSeriesDto> {
    // Require at least VIEWER role to access time-series data
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.applicationsService.getTimeSeries(organizationId)
  }
}
