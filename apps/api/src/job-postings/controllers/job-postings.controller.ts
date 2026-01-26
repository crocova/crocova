import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { CheckPermission } from "../../permissions/decorators/check-permission.decorator"
import { PermissionsGuard } from "../../permissions/guards/permissions.guard"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateJobPostingDto } from "../dtos/create-job-posting.dto"
import { JobPostingQueryDto } from "../dtos/job-posting-query.dto"
import { JobPostingVersionListItemDto } from "../dtos/job-posting-version.dto"
import {
  JobPostingDto,
  JobPostingSummaryDto,
  JobPostingWithDetailsDto,
} from "../dtos/job-posting.dto"
import { UpdateJobPostingDto } from "../dtos/update-job-posting.dto"
import { JobPostingVersionsService } from "../services/job-posting-versions.service"
import { JobPostingsService } from "../services/job-postings.service"

@ApiTags("job-postings")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("organizations/:organizationId/job-postings")
export class JobPostingsController {
  constructor(
    private readonly jobPostingsService: JobPostingsService,
    private readonly versionsService: JobPostingVersionsService
  ) {}

  @Post()
  @CheckPermission("create", "JobPosting")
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
    return this.jobPostingsService.create(organizationId, req.user.id, createDto)
  }

  @Get()
  @CheckPermission("read", "JobPosting")
  @ApiOperation({ summary: "List all job postings in an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "Paginated list of job postings",
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() _req: { user: UserDto },
    @Query() query: JobPostingQueryDto
  ): Promise<PaginatedResponseDto<JobPostingSummaryDto>> {
    return this.jobPostingsService.findAll(organizationId, query)
  }

  @Get(":jobPostingId")
  @CheckPermission("read", "JobPosting")
  @ApiOperation({ summary: "Get job posting details" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "jobPostingId", description: "Job Posting ID" })
  @ApiResponse({ status: 200, description: "Job posting details", type: JobPostingWithDetailsDto })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Job posting not found" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("jobPostingId") jobPostingId: string,
    @Request() _req: { user: UserDto }
  ): Promise<JobPostingWithDetailsDto> {
    return this.jobPostingsService.findById(jobPostingId, organizationId)
  }

  @Patch(":jobPostingId")
  @CheckPermission("update", "JobPosting")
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
    return this.jobPostingsService.update(jobPostingId, organizationId, req.user.id, updateDto)
  }

  @Delete(":jobPostingId")
  @CheckPermission("delete", "JobPosting")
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
    return this.jobPostingsService.delete(jobPostingId, organizationId, req.user.id)
  }

  // ============================================================================
  // Version History
  // ============================================================================

  @Get(":jobPostingId/versions")
  @CheckPermission("read", "JobPosting")
  @ApiOperation({ summary: "Get version history for job posting" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "jobPostingId", description: "Job Posting ID" })
  @ApiResponse({
    status: 200,
    description: "Version history list",
    type: [JobPostingVersionListItemDto],
  })
  @ApiResponse({ status: 404, description: "Job posting not found" })
  async getVersions(
    @Param("organizationId") organizationId: string,
    @Param("jobPostingId") jobPostingId: string,
    @Request() _req: { user: UserDto }
  ): Promise<JobPostingVersionListItemDto[]> {
    return this.versionsService.getVersions(jobPostingId, organizationId)
  }

  @Post(":jobPostingId/versions/:versionId/restore")
  @HttpCode(HttpStatus.OK)
  @CheckPermission("update", "JobPosting")
  @ApiOperation({ summary: "Restore job posting from a previous version" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "jobPostingId", description: "Job Posting ID" })
  @ApiParam({ name: "versionId", description: "Version ID to restore" })
  @ApiResponse({
    status: 200,
    description: "Job posting restored successfully",
    type: JobPostingWithDetailsDto,
  })
  @ApiResponse({ status: 404, description: "Version not found" })
  async restoreVersion(
    @Param("organizationId") organizationId: string,
    @Param("jobPostingId") jobPostingId: string,
    @Param("versionId") versionId: string,
    @Request() req: { user: UserDto }
  ): Promise<JobPostingWithDetailsDto> {
    return this.versionsService.restoreVersion(jobPostingId, organizationId, versionId, req.user.id)
  }
}
