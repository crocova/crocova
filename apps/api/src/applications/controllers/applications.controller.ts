import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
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
import { ApplicationStatus, OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { ApplicationEventDto } from "../dtos/application-event.dto"
import {
  ApplicationDto,
  ApplicationSummaryDto,
  ApplicationWithDetailsDto,
} from "../dtos/application.dto"
import { UpdateApplicationDto } from "../dtos/update-application.dto"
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

  @Get()
  @ApiOperation({ summary: "List all applications for an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({ name: "jobPostingId", required: false, description: "Filter by job posting" })
  @ApiQuery({ name: "status", enum: ApplicationStatus, required: false })
  @ApiQuery({ name: "applicantId", required: false, description: "Filter by applicant" })
  @ApiQuery({ name: "search", required: false, description: "Search by applicant name or email" })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "offset", required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: "List of applications",
    type: [ApplicationSummaryDto],
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Query("jobPostingId") jobPostingId?: string,
    @Query("status") status?: ApplicationStatus,
    @Query("applicantId") applicantId?: string,
    @Query("search") search?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string
  ): Promise<{ data: ApplicationSummaryDto[]; total: number }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.applicationsService.findAll(organizationId, {
      jobPostingId,
      status,
      applicantId,
      search,
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
    })
  }

  @Get("stats")
  @ApiOperation({ summary: "Get application count by status" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({ name: "jobPostingId", required: false, description: "Filter by job posting" })
  @ApiResponse({
    status: 200,
    description: "Application count by status",
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async getStats(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Query("jobPostingId") jobPostingId?: string
  ): Promise<Record<ApplicationStatus, number>> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.applicationsService.getCountByStatus(organizationId, jobPostingId)
  }

  @Get(":applicationId")
  @ApiOperation({ summary: "Get application details" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "applicationId", description: "Application ID" })
  @ApiResponse({ status: 200, description: "Application details", type: ApplicationWithDetailsDto })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Application not found" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("applicationId") applicationId: string,
    @Request() req: { user: UserDto }
  ): Promise<ApplicationWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.applicationsService.findById(applicationId, organizationId)
  }

  @Get(":applicationId/events")
  @ApiOperation({ summary: "Get application event history" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "applicationId", description: "Application ID" })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "offset", required: false, type: Number })
  @ApiResponse({ status: 200, description: "Application events", type: [ApplicationEventDto] })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Application not found" })
  async getEvents(
    @Param("organizationId") organizationId: string,
    @Param("applicationId") applicationId: string,
    @Request() req: { user: UserDto },
    @Query("limit") limit?: string,
    @Query("offset") offset?: string
  ): Promise<{ data: ApplicationEventDto[]; total: number }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.applicationsService.getEvents(applicationId, organizationId, {
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
    })
  }

  @Patch(":applicationId")
  @ApiOperation({ summary: "Update application" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "applicationId", description: "Application ID" })
  @ApiResponse({
    status: 200,
    description: "Application updated successfully",
    type: ApplicationDto,
  })
  @ApiResponse({ status: 400, description: "Invalid status transition" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Application not found" })
  async update(
    @Param("organizationId") organizationId: string,
    @Param("applicationId") applicationId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateApplicationDto
  ): Promise<ApplicationDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.applicationsService.update(applicationId, organizationId, req.user.id, updateDto)
  }

  @Patch(":applicationId/status")
  @ApiOperation({ summary: "Update application status" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "applicationId", description: "Application ID" })
  @ApiResponse({
    status: 200,
    description: "Application status updated successfully",
    type: ApplicationDto,
  })
  @ApiResponse({ status: 400, description: "Invalid status transition" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Application not found" })
  async updateStatus(
    @Param("organizationId") organizationId: string,
    @Param("applicationId") applicationId: string,
    @Request() req: { user: UserDto },
    @Body("status") status: ApplicationStatus
  ): Promise<ApplicationDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.applicationsService.updateStatus(applicationId, organizationId, req.user.id, status)
  }

  @Delete(":applicationId")
  @ApiOperation({ summary: "Delete application" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "applicationId", description: "Application ID" })
  @ApiResponse({
    status: 200,
    description: "Application deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Application not found" })
  async remove(
    @Param("organizationId") organizationId: string,
    @Param("applicationId") applicationId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.applicationsService.delete(applicationId, organizationId, req.user.id)
  }
}
