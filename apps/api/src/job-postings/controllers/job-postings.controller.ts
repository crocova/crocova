import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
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
import { JobPostingStatus, OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { AddLocationDto } from "../dtos/add-location.dto"
import { CreateJobPostingDto } from "../dtos/create-job-posting.dto"
import {
  JobPostingDto,
  JobPostingLocationDto,
  JobPostingSummaryDto,
  JobPostingWithDetailsDto,
} from "../dtos/job-posting.dto"
import { UpdateJobPostingDto } from "../dtos/update-job-posting.dto"
import { JobPostingsService } from "../services/job-postings.service"

@ApiTags("job-postings")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/job-postings")
export class JobPostingsController {
  constructor(
    private readonly jobPostingsService: JobPostingsService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new job posting" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 201,
    description: "Job posting created successfully",
    type: JobPostingDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateJobPostingDto
  ): Promise<JobPostingDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.jobPostingsService.create(organizationId, req.user.id, createDto)
  }

  @Get()
  @ApiOperation({ summary: "List all job postings in an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({ name: "status", enum: JobPostingStatus, required: false })
  @ApiQuery({ name: "departmentId", required: false })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({ name: "offset", required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: "List of job postings",
    type: [JobPostingSummaryDto],
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Query("status") status?: JobPostingStatus,
    @Query("departmentId") departmentId?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string
  ): Promise<{ data: JobPostingSummaryDto[]; total: number }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.jobPostingsService.findAll(organizationId, {
      status,
      departmentId,
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
    })
  }

  @Get(":jobPostingId")
  @ApiOperation({ summary: "Get job posting details" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "jobPostingId", description: "Job Posting ID" })
  @ApiResponse({ status: 200, description: "Job posting details", type: JobPostingWithDetailsDto })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Job posting not found" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("jobPostingId") jobPostingId: string,
    @Request() req: { user: UserDto }
  ): Promise<JobPostingWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.jobPostingsService.findById(jobPostingId, organizationId)
  }

  @Patch(":jobPostingId")
  @ApiOperation({ summary: "Update job posting" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "jobPostingId", description: "Job Posting ID" })
  @ApiResponse({
    status: 200,
    description: "Job posting updated successfully",
    type: JobPostingDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Job posting not found" })
  async update(
    @Param("organizationId") organizationId: string,
    @Param("jobPostingId") jobPostingId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateJobPostingDto
  ): Promise<JobPostingDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.jobPostingsService.update(jobPostingId, organizationId, req.user.id, updateDto)
  }

  @Delete(":jobPostingId")
  @ApiOperation({ summary: "Delete job posting" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "jobPostingId", description: "Job Posting ID" })
  @ApiResponse({
    status: 200,
    description: "Job posting deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Job posting not found" })
  async remove(
    @Param("organizationId") organizationId: string,
    @Param("jobPostingId") jobPostingId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.jobPostingsService.delete(jobPostingId, organizationId, req.user.id)
  }

  @Post(":jobPostingId/locations")
  @ApiOperation({ summary: "Add a location to job posting" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "jobPostingId", description: "Job Posting ID" })
  @ApiResponse({
    status: 201,
    description: "Location added successfully",
    type: JobPostingLocationDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Job posting not found" })
  @ApiResponse({ status: 409, description: "Duplicate location already exists" })
  async addLocation(
    @Param("organizationId") organizationId: string,
    @Param("jobPostingId") jobPostingId: string,
    @Request() req: { user: UserDto },
    @Body() addLocationDto: AddLocationDto
  ): Promise<JobPostingLocationDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.jobPostingsService.addLocation(
      jobPostingId,
      organizationId,
      req.user.id,
      addLocationDto
    )
  }

  @Delete(":jobPostingId/locations/:locationId")
  @ApiOperation({ summary: "Remove a location from job posting" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "jobPostingId", description: "Job Posting ID" })
  @ApiParam({ name: "locationId", description: "Location ID" })
  @ApiResponse({
    status: 200,
    description: "Location removed successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 400, description: "Cannot remove the last location" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Job posting or location not found" })
  async removeLocation(
    @Param("organizationId") organizationId: string,
    @Param("jobPostingId") jobPostingId: string,
    @Param("locationId") locationId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.jobPostingsService.removeLocation(
      jobPostingId,
      organizationId,
      locationId,
      req.user.id
    )
  }
}
