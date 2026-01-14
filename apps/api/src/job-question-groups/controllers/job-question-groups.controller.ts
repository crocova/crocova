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
import { OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { AffectedJobsResponseDto } from "../dtos/affected-jobs.dto"
import { CreateJobQuestionGroupDto } from "../dtos/create-job-question-group.dto"
import { JobQuestionGroupQueryDto } from "../dtos/job-question-group-query.dto"
import { JobQuestionGroupDto, JobQuestionGroupWithCreatorDto } from "../dtos/job-question-group.dto"
import { UpdateJobQuestionGroupDto } from "../dtos/update-job-question-group.dto"
import { JobQuestionGroupsService } from "../services/job-question-groups.service"

@ApiTags("job-question-groups")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/job-question-groups")
export class JobQuestionGroupsController {
  constructor(
    private readonly service: JobQuestionGroupsService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new job question group" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 201,
    description: "Question group created successfully",
    type: JobQuestionGroupDto,
  })
  @ApiResponse({
    status: 400,
    description: "Group name already exists or validation error",
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateJobQuestionGroupDto
  ): Promise<JobQuestionGroupDto> {
    // Only owner/admin can create question groups
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.service.create(organizationId, req.user.id, createDto)
  }

  @Get()
  @ApiOperation({ summary: "List all job question groups in an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({ name: "page", required: false, description: "Page number" })
  @ApiQuery({ name: "limit", required: false, description: "Items per page" })
  @ApiQuery({ name: "search", required: false, description: "Search by name or description" })
  @ApiQuery({ name: "sortBy", required: false, description: "Field to sort by" })
  @ApiQuery({
    name: "sortOrder",
    required: false,
    enum: ["asc", "desc"],
    description: "Sort order",
  })
  @ApiResponse({ status: 200, description: "List of question groups" })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Query() query: JobQuestionGroupQueryDto
  ): Promise<PaginatedResponseDto<JobQuestionGroupWithCreatorDto>> {
    // Any member can view question groups
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.service.findAll(organizationId, query)
  }

  @Get(":groupId/affected-jobs")
  @ApiOperation({ summary: "Get job postings that use this question group" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "groupId", description: "Question Group ID" })
  @ApiResponse({
    status: 200,
    description: "List of affected job postings",
    type: AffectedJobsResponseDto,
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Question group not found" })
  async getAffectedJobs(
    @Param("organizationId") organizationId: string,
    @Param("groupId") groupId: string,
    @Request() req: { user: UserDto }
  ): Promise<AffectedJobsResponseDto> {
    // Any member can view affected jobs
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.service.getAffectedJobs(groupId, organizationId)
  }

  @Get(":groupId")
  @ApiOperation({ summary: "Get question group details" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "groupId", description: "Question Group ID" })
  @ApiResponse({
    status: 200,
    description: "Question group details",
    type: JobQuestionGroupWithCreatorDto,
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Question group not found" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("groupId") groupId: string,
    @Request() req: { user: UserDto }
  ): Promise<JobQuestionGroupWithCreatorDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.service.findById(groupId, organizationId)
  }

  @Patch(":groupId")
  @ApiOperation({ summary: "Update question group" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "groupId", description: "Question Group ID" })
  @ApiResponse({
    status: 200,
    description: "Question group updated successfully",
    type: JobQuestionGroupDto,
  })
  @ApiResponse({
    status: 400,
    description: "Group name already exists or validation error",
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Question group not found" })
  async update(
    @Param("organizationId") organizationId: string,
    @Param("groupId") groupId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateJobQuestionGroupDto
  ): Promise<JobQuestionGroupDto> {
    // Only owner/admin can update question groups
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.service.update(groupId, organizationId, updateDto)
  }

  @Delete(":groupId")
  @ApiOperation({ summary: "Delete question group" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "groupId", description: "Question Group ID" })
  @ApiResponse({
    status: 200,
    description: "Question group deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Question group not found" })
  async remove(
    @Param("organizationId") organizationId: string,
    @Param("groupId") groupId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    // Only owner/admin can delete question groups
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.service.delete(groupId, organizationId)
  }
}
