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
import { JourneyStatus, JourneyTriggerType, OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { PaginatedResponseDto } from "../../common/dtos/pagination.dto"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateJourneyDto } from "../dtos/create-journey.dto"
import { JourneyEventDto } from "../dtos/journey-event.dto"
import { JourneyQueryDto } from "../dtos/journey-query.dto"
import { JourneyStepDto, JourneyStepWithNotificationsDto } from "../dtos/journey-step.dto"
import { JourneyDto, JourneySummaryDto, JourneyWithDetailsDto } from "../dtos/journey.dto"
import {
  AddJourneyStepDto,
  ReorderJourneyStepsDto,
  UpdateJourneyDto,
  UpdateJourneyStepDto,
} from "../dtos/update-journey.dto"
import { JourneysService } from "../services/journeys.service"

@ApiTags("journeys")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/journeys")
export class JourneysController {
  constructor(
    private readonly journeysService: JourneysService,
    private readonly organizationsService: OrganizationsService
  ) {}

  // === Journey CRUD ===

  @Post()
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
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeysService.create(organizationId, req.user.id, createDto)
  }

  @Get()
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
    @Request() req: { user: UserDto },
    @Query() query: JourneyQueryDto
  ): Promise<PaginatedResponseDto<JourneySummaryDto>> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.journeysService.findAll(organizationId, query)
  }

  @Get(":journeyId")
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
    @Request() req: { user: UserDto }
  ): Promise<JourneyWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.journeysService.findById(journeyId, organizationId)
  }

  @Patch(":journeyId")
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
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeysService.update(journeyId, organizationId, req.user.id, updateDto)
  }

  @Delete(":journeyId")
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
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.journeysService.delete(journeyId, organizationId, req.user.id)
  }

  // === Status Management ===

  @Post(":journeyId/activate")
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
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeysService.activate(journeyId, organizationId, req.user.id)
  }

  @Post(":journeyId/pause")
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
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeysService.pause(journeyId, organizationId, req.user.id)
  }

  @Post(":journeyId/archive")
  @ApiOperation({ summary: "Archive journey" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 200,
    description: "Journey archived successfully",
    type: JourneyDto,
  })
  @ApiResponse({ status: 400, description: "Journey has active executions" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async archive(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto }
  ): Promise<JourneyDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.journeysService.archive(journeyId, organizationId, req.user.id)
  }

  @Post(":journeyId/restore")
  @ApiOperation({ summary: "Restore archived journey to draft" })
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
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    return this.journeysService.restore(journeyId, organizationId, req.user.id)
  }

  @Post(":journeyId/duplicate")
  @ApiOperation({ summary: "Duplicate journey" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 201,
    description: "Journey duplicated successfully",
    type: JourneyDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async duplicate(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto }
  ): Promise<JourneyDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeysService.duplicate(journeyId, organizationId, req.user.id)
  }

  // === Step Management ===

  @Post(":journeyId/steps")
  @ApiOperation({ summary: "Add step to journey" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 201,
    description: "Step added successfully",
    type: JourneyStepWithNotificationsDto,
  })
  @ApiResponse({ status: 400, description: "Cannot modify archived journey" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async addStep(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto },
    @Body() addStepDto: AddJourneyStepDto
  ): Promise<JourneyStepWithNotificationsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeysService.addStep(journeyId, organizationId, req.user.id, addStepDto)
  }

  @Patch(":journeyId/steps/:stepId")
  @ApiOperation({ summary: "Update step" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiParam({ name: "stepId", description: "Step ID" })
  @ApiResponse({
    status: 200,
    description: "Step updated successfully",
    type: JourneyStepDto,
  })
  @ApiResponse({
    status: 400,
    description: "Cannot modify archived journey or step not in journey",
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async updateStep(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Param("stepId") stepId: string,
    @Request() req: { user: UserDto },
    @Body() updateStepDto: UpdateJourneyStepDto
  ): Promise<JourneyStepDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeysService.updateStep(
      journeyId,
      stepId,
      organizationId,
      req.user.id,
      updateStepDto
    )
  }

  @Delete(":journeyId/steps/:stepId")
  @ApiOperation({ summary: "Delete step" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiParam({ name: "stepId", description: "Step ID" })
  @ApiResponse({
    status: 200,
    description: "Step deleted successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: "Cannot modify archived journey or step not in journey",
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async deleteStep(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Param("stepId") stepId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeysService.deleteStep(journeyId, stepId, organizationId, req.user.id)
  }

  @Post(":journeyId/steps/reorder")
  @ApiOperation({ summary: "Reorder steps" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 200,
    description: "Steps reordered successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 400, description: "Cannot modify archived journey or invalid step IDs" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async reorderSteps(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto },
    @Body() reorderDto: ReorderJourneyStepsDto
  ): Promise<{ success: boolean }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeysService.reorderSteps(
      journeyId,
      organizationId,
      req.user.id,
      reorderDto.stepIds
    )
  }

  // === Events ===

  @Get(":journeyId/events")
  @ApiOperation({ summary: "Get journey audit events" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiQuery({ name: "limit", required: false, description: "Number of events to return" })
  @ApiQuery({ name: "offset", required: false, description: "Offset for pagination" })
  @ApiResponse({
    status: 200,
    description: "Journey events",
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  @ApiResponse({ status: 404, description: "Journey not found" })
  async getEvents(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto },
    @Query("limit") limit?: string,
    @Query("offset") offset?: string
  ): Promise<{ data: JourneyEventDto[]; total: number }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.journeysService.getEvents(journeyId, organizationId, {
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
    })
  }
}
