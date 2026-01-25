import { Controller, Get, Param, Request, UseGuards } from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { CheckPermission } from "../../permissions/decorators/check-permission.decorator"
import { PermissionsGuard } from "../../permissions/guards/permissions.guard"
import { UserDto } from "../../users/dtos/user.dto"
import { ApplicationAnalyticsDto } from "../dtos/analytics.dto"
import { ApplicationTimeSeriesDto } from "../dtos/time-series.dto"
import { ApplicationsService } from "../services/applications.service"

@ApiTags("applications")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("organizations/:organizationId/applications")
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Get("analytics")
  @CheckPermission("read", "Application")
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
    @Request() _req: { user: UserDto }
  ): Promise<ApplicationAnalyticsDto> {
    return this.applicationsService.getAnalytics(organizationId)
  }

  @Get("analytics/time-series")
  @CheckPermission("read", "Application")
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
    @Request() _req: { user: UserDto }
  ): Promise<ApplicationTimeSeriesDto> {
    return this.applicationsService.getTimeSeries(organizationId)
  }
}
