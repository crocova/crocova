import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Request,
  Res,
  StreamableFile,
  UseGuards,
} from "@nestjs/common"
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"
import type { Response } from "express"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { DocumentsService } from "../../documents/services/documents.service"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import {
  ApproveExecutionDto,
  JourneyExecutionsResponseDto,
  RejectExecutionDto,
} from "../dtos/journey-execution.dto"
import { JourneyExecutionService } from "../execution/services/journey-execution.service"

@ApiTags("journey-executions")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/journeys/:journeyId/executions")
export class JourneyExecutionsController {
  constructor(
    private readonly journeyExecutionService: JourneyExecutionService,
    private readonly organizationsService: OrganizationsService,
    private readonly documentsService: DocumentsService
  ) {}

  @Get()
  @ApiOperation({ summary: "Get all executions for a journey (kanban view)" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiResponse({
    status: 200,
    description: "Executions retrieved successfully",
    type: JourneyExecutionsResponseDto,
  })
  async getExecutions(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Request() req: { user: UserDto }
  ): Promise<JourneyExecutionsResponseDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    return this.journeyExecutionService.getExecutionsForKanban(journeyId, organizationId)
  }

  @Post(":executionId/approve")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Approve a step execution that is waiting for approval" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiParam({ name: "executionId", description: "Execution ID" })
  @ApiResponse({
    status: 200,
    description: "Execution approved successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 400, description: "No step waiting for approval" })
  @ApiResponse({ status: 404, description: "Execution not found" })
  async approveExecution(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Param("executionId") executionId: string,
    @Request() req: { user: UserDto },
    @Body() dto: ApproveExecutionDto
  ): Promise<SuccessResponseDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    await this.journeyExecutionService.approveExecution(
      executionId,
      journeyId,
      organizationId,
      req.user.id,
      dto
    )

    return { success: true, message: "Execution approved successfully" }
  }

  @Post(":executionId/reject")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Reject a step execution that is waiting for approval" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiParam({ name: "executionId", description: "Execution ID" })
  @ApiResponse({
    status: 200,
    description: "Execution rejected successfully",
    type: SuccessResponseDto,
  })
  @ApiResponse({ status: 400, description: "No step waiting for approval" })
  @ApiResponse({ status: 404, description: "Execution not found" })
  async rejectExecution(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Param("executionId") executionId: string,
    @Request() req: { user: UserDto },
    @Body() dto: RejectExecutionDto
  ): Promise<SuccessResponseDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    await this.journeyExecutionService.rejectExecution(
      executionId,
      journeyId,
      organizationId,
      req.user.id,
      dto
    )

    return { success: true, message: "Execution rejected successfully" }
  }

  @Get(":executionId/resume")
  @ApiOperation({ summary: "Download the resume/CV file for an execution" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "journeyId", description: "Journey ID" })
  @ApiParam({ name: "executionId", description: "Execution ID" })
  @ApiResponse({
    status: 200,
    description: "Resume file stream",
  })
  @ApiResponse({ status: 404, description: "Execution or resume not found" })
  async downloadResume(
    @Param("organizationId") organizationId: string,
    @Param("journeyId") journeyId: string,
    @Param("executionId") executionId: string,
    @Request() req: { user: UserDto },
    @Res({ passthrough: true }) res: Response
  ): Promise<StreamableFile> {
    // Verify user has access to organization
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
    ])

    // Get execution with resume info
    const resumeInfo = await this.journeyExecutionService.getResumeInfo(
      executionId,
      journeyId,
      organizationId
    )

    if (!resumeInfo || !resumeInfo.resumeUrl) {
      throw new NotFoundException("Resume not found for this execution")
    }

    // Stream file from S3
    const fileResponse = await this.documentsService.streamFile(
      resumeInfo.resumeUrl,
      resumeInfo.resumeFileName || undefined
    )

    // Set response headers for download
    // Sanitize filename to prevent header injection
    const sanitizedFileName = fileResponse.fileName.replace(/["\r\n;]/g, "_")
    res.set({
      "Content-Type": fileResponse.contentType,
      "Content-Length": fileResponse.contentLength,
      "Content-Disposition": `attachment; filename="${sanitizedFileName}"`,
    })

    return new StreamableFile(fileResponse.stream)
  }
}
