import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from "@nestjs/common"
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger"
import { OrganizationRole } from "@prisma/client"

import { JwtAuthGuard } from "../../auth/guards/jwt-auth.guard"
import { SuccessResponseDto } from "../../common/dtos/success-response.dto"
import { OrganizationsService } from "../../organizations/services/organizations.service"
import { UserDto } from "../../users/dtos/user.dto"
import { CreateInterviewTemplateDto } from "../dtos/create-interview-template.dto"
import { InterviewTemplateWithDetailsDto } from "../dtos/interview-template.dto"
import { UpdateInterviewTemplateDto } from "../dtos/update-interview-template.dto"
import { InterviewTemplatesService } from "../services/interview-templates.service"

@ApiTags("interview-templates")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("organizations/:organizationId/interview-templates")
export class InterviewTemplatesController {
  constructor(
    private readonly interviewTemplatesService: InterviewTemplatesService,
    private readonly organizationsService: OrganizationsService
  ) {}

  @Post()
  @ApiOperation({ summary: "Create a new interview template" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 201,
    description: "Interview template created successfully",
    type: InterviewTemplateWithDetailsDto,
  })
  @ApiResponse({ status: 400, description: "Invalid input or template name already exists" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  async create(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto },
    @Body() createDto: CreateInterviewTemplateDto
  ): Promise<InterviewTemplateWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    const template = await this.interviewTemplatesService.create(
      organizationId,
      req.user.id,
      createDto
    )

    // Return with details
    return this.interviewTemplatesService.findById(template.id, organizationId)
  }

  @Get()
  @ApiOperation({ summary: "List all interview templates in an organization" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiResponse({
    status: 200,
    description: "List of interview templates",
    type: [InterviewTemplateWithDetailsDto],
  })
  @ApiResponse({ status: 403, description: "Not a member of this organization" })
  async findAll(
    @Param("organizationId") organizationId: string,
    @Request() req: { user: UserDto }
  ): Promise<InterviewTemplateWithDetailsDto[]> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.interviewTemplatesService.findAll(organizationId)
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a single interview template" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "id", description: "Interview template ID" })
  @ApiResponse({
    status: 200,
    description: "Interview template details",
    type: InterviewTemplateWithDetailsDto,
  })
  @ApiResponse({ status: 404, description: "Interview template not found" })
  async findOne(
    @Param("organizationId") organizationId: string,
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<InterviewTemplateWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
      OrganizationRole.MEMBER,
      OrganizationRole.VIEWER,
    ])

    return this.interviewTemplatesService.findById(id, organizationId)
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update an interview template" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "id", description: "Interview template ID" })
  @ApiResponse({
    status: 200,
    description: "Interview template updated successfully",
    type: InterviewTemplateWithDetailsDto,
  })
  @ApiResponse({ status: 400, description: "Invalid input or template name already exists" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Interview template not found" })
  async update(
    @Param("organizationId") organizationId: string,
    @Param("id") id: string,
    @Request() req: { user: UserDto },
    @Body() updateDto: UpdateInterviewTemplateDto
  ): Promise<InterviewTemplateWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    await this.interviewTemplatesService.update(id, organizationId, updateDto)

    // Return with details
    return this.interviewTemplatesService.findById(id, organizationId)
  }

  @Delete(":id")
  @ApiOperation({ summary: "Delete an interview template (soft delete)" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "id", description: "Interview template ID" })
  @ApiResponse({ status: 200, description: "Interview template deleted successfully" })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Interview template not found" })
  async remove(
    @Param("organizationId") organizationId: string,
    @Param("id") id: string,
    @Request() req: { user: UserDto }
  ): Promise<SuccessResponseDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    await this.interviewTemplatesService.delete(id, organizationId)

    return { success: true }
  }

  @Post(":id/duplicate")
  @ApiOperation({ summary: "Duplicate an interview template" })
  @ApiParam({ name: "organizationId", description: "Organization ID" })
  @ApiParam({ name: "id", description: "Interview template ID to duplicate" })
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Optional new name for the duplicate" },
      },
    },
    required: false,
  })
  @ApiResponse({
    status: 201,
    description: "Interview template duplicated successfully",
    type: InterviewTemplateWithDetailsDto,
  })
  @ApiResponse({ status: 403, description: "Insufficient permissions" })
  @ApiResponse({ status: 404, description: "Interview template not found" })
  async duplicate(
    @Param("organizationId") organizationId: string,
    @Param("id") id: string,
    @Request() req: { user: UserDto },
    @Body() body: { name?: string }
  ): Promise<InterviewTemplateWithDetailsDto> {
    await this.organizationsService.requireRole(organizationId, req.user.id, [
      OrganizationRole.OWNER,
      OrganizationRole.ADMIN,
    ])

    const template = await this.interviewTemplatesService.duplicate(
      id,
      organizationId,
      req.user.id,
      body.name
    )

    // Return with details
    return this.interviewTemplatesService.findById(template.id, organizationId)
  }
}
