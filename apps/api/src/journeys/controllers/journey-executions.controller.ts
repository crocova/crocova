import { Body, Controller, Get, Param, Post, Request, UseGuards } from "@nestjs/common"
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
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import {
  JourneyExecutionDto,
  JourneyExecutionSummaryDto,
  JourneyExecutionWithDetailsDto,
} from "../dtos/journey-execution.dto"
import { StepExecutionWithDetailsDto } from "../dtos/step-execution.dto"
import { JourneyExecutionService } from "../execution/services/journey-execution.service"
import { StepExecutionService } from "../execution/services/step-execution.service"

/**
 * DTO for starting a journey execution manually
 */
class StartExecutionDto {
  applicationId: string
}

/**
 * DTO for pausing/resuming/cancelling executions
 */
class ExecutionActionDto {
  reason?: string
}

@ApiTags("journey-executions")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/journeys/:journeyId/executions")
export class JourneyExecutionsController {
  constructor(
    private readonly journeyExecutionService: JourneyExecutionService,
    private readonly stepExecutionService: StepExecutionService,
    private readonly organizationsService: OrganizationsService
  ) {}

  /**
   * Start a new journey execution manually
   */
  @Post()
  @ApiOperation({ summary: "Start a new journey execution" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 201,
    description: "Execution started successfully",
    type: JourneyExecutionDto,
  })
  @ApiResponse({ status: 404, description: "Journey not found" })
  @ApiResponse({ status: 409, description: "Execution already exists for this application" })
  async startExecution(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto },
    @Body() startDto: StartExecutionDto
  ): Promise<JourneyExecutionDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeyExecutionService.startExecution({
      journeyId,
      applicationId: startDto.applicationId,
      organizationId,
      triggeredById: req.user.id,
    })
  }

  /**
   * Get all executions for a journey
   */
  @Get()
  @ApiOperation({ summary: "List all executions for a journey" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiQuery({ name: "status", required: false, description: "Filter by status" })
  @ApiQuery({ name: "limit", required: false, description: "Limit results" })
  @ApiQuery({ name: "offset", required: false, description: "Offset for pagination" })
  @ApiResponse({
    status: 200,
    description: "List of executions",
  })
  async listExecutions(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto }
  ): Promise<{ data: JourneyExecutionSummaryDto[]; total: number }> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.journeyExecutionService.getExecutionsByJourney(journeyId)
  }

  /**
   * Get a specific execution by ID
   */
  @Get(":executionId")
  @ApiOperation({ summary: "Get a specific execution" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiParam({ name: "executionId", description: "Execution ID" })
  @ApiResponse({
    status: 200,
    description: "Execution details",
    type: JourneyExecutionWithDetailsDto,
  })
  @ApiResponse({ status: 404, description: "Execution not found" })
  async getExecution(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Param("executionId") executionId: string,
    @Request() req: { user: UserDto }
  ): Promise<JourneyExecutionWithDetailsDto | null> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.journeyExecutionService.getExecutionWithDetails(executionId)
  }

  /**
   * Get step executions for an execution
   */
  @Get(":executionId/steps")
  @ApiOperation({ summary: "Get step executions for a journey execution" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiParam({ name: "executionId", description: "Execution ID" })
  @ApiResponse({
    status: 200,
    description: "List of step executions",
    type: [StepExecutionWithDetailsDto],
  })
  async getStepExecutions(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Param("executionId") executionId: string,
    @Request() req: { user: UserDto }
  ): Promise<StepExecutionWithDetailsDto[]> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.stepExecutionService.getStepExecutionsByExecutionId(executionId)
  }

  /**
   * Pause a running execution
   */
  @Post(":executionId/pause")
  @ApiOperation({ summary: "Pause a running execution" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiParam({ name: "executionId", description: "Execution ID" })
  @ApiResponse({
    status: 200,
    description: "Execution paused successfully",
    type: JourneyExecutionDto,
  })
  @ApiResponse({ status: 404, description: "Execution not found" })
  @ApiResponse({ status: 409, description: "Execution cannot be paused" })
  async pauseExecution(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Param("executionId") executionId: string,
    @Request() req: { user: UserDto }
  ): Promise<JourneyExecutionDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeyExecutionService.pauseExecution(executionId, req.user.id)
  }

  /**
   * Resume a paused execution
   */
  @Post(":executionId/resume")
  @ApiOperation({ summary: "Resume a paused execution" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiParam({ name: "executionId", description: "Execution ID" })
  @ApiResponse({
    status: 200,
    description: "Execution resumed successfully",
    type: JourneyExecutionDto,
  })
  @ApiResponse({ status: 404, description: "Execution not found" })
  @ApiResponse({ status: 409, description: "Execution cannot be resumed" })
  async resumeExecution(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Param("executionId") executionId: string,
    @Request() req: { user: UserDto }
  ): Promise<JourneyExecutionDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeyExecutionService.resumeExecution(executionId, req.user.id)
  }

  /**
   * Cancel an execution
   */
  @Post(":executionId/cancel")
  @ApiOperation({ summary: "Cancel an execution" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiParam({ name: "executionId", description: "Execution ID" })
  @ApiResponse({
    status: 200,
    description: "Execution cancelled successfully",
    type: JourneyExecutionDto,
  })
  @ApiResponse({ status: 404, description: "Execution not found" })
  @ApiResponse({ status: 409, description: "Execution cannot be cancelled" })
  async cancelExecution(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Param("executionId") executionId: string,
    @Request() req: { user: UserDto },
    @Body() actionDto: ExecutionActionDto
  ): Promise<JourneyExecutionDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeyExecutionService.cancelExecution(executionId, actionDto.reason, req.user.id)
  }
}
