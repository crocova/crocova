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
import { JourneyStatus, JourneyTriggerType } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { CheckPermission } from "../../permissions/decorators/check-permission.decorator"
import { PermissionsGuard } from "../../permissions/guards/permissions.guard"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateJourneyDto } from "../dtos/create-journey.dto"
import { ExtractCriteriaRequestDto, ExtractCriteriaResponseDto } from "../dtos/extract-criteria.dto"
import { JourneyQueryDto } from "../dtos/journey-query.dto"
import { JourneyDto, JourneySummaryDto, JourneyWithDetailsDto } from "../dtos/journey.dto"
import { UpdateJourneyDto } from "../dtos/update-journey.dto"
import { CriteriaExtractionService } from "../services/criteria-extraction.service"
import { JourneysService } from "../services/journeys.service"

@ApiTags("journeys")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller("organizations/:organizationId/journeys")
export class JourneysController {
  constructor(
    private readonly journeysService: JourneysService,
    private readonly criteriaExtractionService: CriteriaExtractionService
  ) {}

  // === Journey CRUD ===

  @Post()
  @CheckPermission("create", "Journey")
  @ApiOperation({ summary: "Create a new journey" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 201,
    description: "Journey created successfully",
    type: JourneyDto,
  })
  @ApiResponse({ status: 400, description: "Journey name already exists" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateJourneyDto
  ): Promise<JourneyDto> {
    return this.journeysService.create(organizationId, req.user.id, createDto)
  }

  @Get()
  @CheckPermission("read", "Journey")
  @ApiOperation({ summary: "List all journeys in an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiQuery({ name: "page", required: false, description: "Page number" })
  @ApiQuery({ name: "limit", required: false, description: "Items per page" })
  @ApiQuery({ name: "search", required: false, description: "Search by name or description" })
  @ApiQuery({
    name: "status",
    required: false,
    enum: JourneyStatus,
    description: "Filter by status",
  })
  @ApiQuery({
    name: "triggerType",
    required: false,
    enum: JourneyTriggerType,
    description: "Filter by trigger type",
  })
  @ApiQuery({ name: "sortBy", required: false, description: "Field to sort by" })
  @ApiQuery({
    name: "sortOrder",
    required: false,
    enum: ["asc", "desc"],
    description: "Sort order",
  })
  @ApiResponse({ status: 200, description: "List of journeys" })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() _req: { user: UserDto },
    @Query() query: JourneyQueryDto
  ): Promise<PaginatedResponseDto<JourneySummaryDto>> {
    return this.journeysService.findAll(organizationId, query)
  }

  @Get(":journeyId")
  @CheckPermission("read", "Journey")
  @ApiOperation({ summary: "Get journey details" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 200,
    description: "Journey details",
    type: JourneyWithDetailsDto,
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() _req: { user: UserDto }
  ): Promise<JourneyWithDetailsDto> {
    return this.journeysService.findById(journeyId, organizationId)
  }

  @Patch(":journeyId")
  @CheckPermission("update", "Journey")
  @ApiOperation({ summary: "Update journey" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 200,
    description: "Journey updated successfully",
    type: JourneyDto,
  })
  @ApiResponse({ status: 400, description: "Journey name already exists or validation error" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async update(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateJourneyDto
  ): Promise<JourneyDto> {
    return this.journeysService.update(journeyId, organizationId, req.user.id, updateDto)
  }

  @Delete(":journeyId")
  @CheckPermission("delete", "Journey")
  @ApiOperation({ summary: "Delete journey" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 200,
    description: "Journey deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 400, description: "Journey has active executions" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async remove(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    return this.journeysService.delete(journeyId, organizationId, req.user.id)
  }

  // === Status Management ===

  @Post(":journeyId/activate")
  @CheckPermission("update", "Journey")
  @ApiOperation({ summary: "Activate journey" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 200,
    description: "Journey activated successfully",
    type: JourneyDto,
  })
  @ApiResponse({ status: 400, description: "Journey cannot be activated" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async activate(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto }
  ): Promise<JourneyDto> {
    return this.journeysService.activate(journeyId, organizationId, req.user.id)
  }

  @Post(":journeyId/pause")
  @CheckPermission("update", "Journey")
  @ApiOperation({ summary: "Pause journey" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 200,
    description: "Journey paused successfully",
    type: JourneyDto,
  })
  @ApiResponse({ status: 400, description: "Journey is not active" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async pause(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto }
  ): Promise<JourneyDto> {
    return this.journeysService.pause(journeyId, organizationId, req.user.id)
  }

  @Post(":journeyId/archive")
  @CheckPermission("archive", "Journey")
  @ApiOperation({ summary: "Archive journey" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 200,
    description: "Journey archived successfully",
    type: JourneyDto,
  })
  @ApiResponse({ status: 400, description: "Journey is active or already archived" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async archive(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto }
  ): Promise<JourneyDto> {
    return this.journeysService.archive(journeyId, organizationId, req.user.id)
  }

  @Post(":journeyId/restore")
  @CheckPermission("update", "Journey")
  @ApiOperation({ summary: "Restore archived journey" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 200,
    description: "Journey restored successfully",
    type: JourneyDto,
  })
  @ApiResponse({ status: 400, description: "Journey is not archived" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async restore(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto }
  ): Promise<JourneyDto> {
    return this.journeysService.restore(journeyId, organizationId, req.user.id)
  }

  // === CV Analysis Criteria Extraction ===

  @Post("extract-criteria")
  @CheckPermission("create", "Journey")
  @ApiOperation({
    summary: "Extract CV analysis criteria from job description",
    description:
      "Use AI to analyze a job description and suggest evaluation criteria for CV analysis",
  })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 201,
    description: "Criteria extracted successfully",
    type: ExtractCriteriaResponseDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async extractCriteria(
    @Param("organizationId") _organizationId: string,
    @Request() _req: { user: UserDto },
    @Body() dto: ExtractCriteriaRequestDto
  ): Promise<ExtractCriteriaResponseDto> {
    const criteria = await this.criteriaExtractionService.extractCriteriaFromJobDescription(
      dto.jobDescription
    )

    return { criteria }
  }
}
